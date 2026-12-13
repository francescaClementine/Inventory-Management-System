<script lang="ts">
	import { enhance } from '$app/forms';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import ProductPicker from '#lib/components/ProductPicker.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { STOCK_OUT_REASONS } from '#lib/schemas/stock';
	import { formatReason, formatUnit, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { ActiveProductOption, StockBatchOption } from '#lib/server/stock';

	let {
		data,
		form
	}: {
		data: {
			products: ActiveProductOption[];
			batches: StockBatchOption[];
			preselectedId: string;
		};
		form?: {
			success?: boolean;
			error?: string;
			fieldErrors?: Record<string, string>;
			values?: Record<string, string>;
			movement?: { current_stock?: number; quantity?: number };
		} | null;
	} = $props();

	let selectedId = $state('');
	let quantity = $state('');
	let reason = $state<(typeof STOCK_OUT_REASONS)[number]>('used_in_kitchen');
	let note = $state('');
	let submitting = $state(false);
	let toastMessage = $state('');

	$effect(() => {
		if (!selectedId && data.preselectedId) {
			selectedId = data.preselectedId;
		}
	});

	const selectedProduct = $derived(data.products.find((p) => p.id === selectedId) ?? null);
	const selectedBatches = $derived(
		selectedId ? data.batches.filter((b) => b.product_id === selectedId) : []
	);
	const numericQty = $derived(Number(quantity));
	const exceedsStock = $derived(
		Boolean(
			selectedProduct &&
				Number.isFinite(numericQty) &&
				numericQty > 0 &&
				numericQty > Number(selectedProduct.current_stock)
		)
	);

	function stepQuantity(delta: number) {
		const unit = selectedProduct?.unit;
		const step = unit === 'g' || unit === 'ml' ? 50 : 1;
		const cur = Number(quantity || 0);
		const safeCur = Number.isFinite(cur) ? cur : 0;
		const rawNext = Math.max(0, Math.round((safeCur + delta * step) * 1000) / 1000);
		const max = selectedProduct ? Number(selectedProduct.current_stock) : Number.POSITIVE_INFINITY;
		const clamped = Math.min(max, rawNext);
		quantity = clamped <= 0 ? '' : String(clamped);
	}

	function daysUntil(isoDate: string): number {
		const todayIst = new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
		const a = Date.parse(`${isoDate}T00:00:00Z`);
		const b = Date.parse(`${todayIst}T00:00:00Z`);
		return Math.round((a - b) / 86400000);
	}

	function formatShortDate(isoOrTs: string): string {
		const datePart = isoOrTs.slice(0, 10);
		return new Date(`${datePart}T00:00:00Z`).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC'
		});
	}
</script>

<div class="mx-auto max-w-xl space-y-5">
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('stockOutTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('stockOutSub')}</p>
		</div>
		<a
			href="/stock/history"
			class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
		>
			{tr('historyBtn')}
		</a>
	</div>

	{#if data.products.length === 0}
		<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-bold text-ink">{tr('noActiveItemsTitle')}</p>
			<p class="mt-1 text-sm text-ink-muted">{tr('noActiveItemsOutSub')}</p>
			<a
				href="/products"
				class="mt-4 inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-5 py-2.5 text-sm font-semibold text-navy hover:bg-cream-dark"
			>
				{tr('goToItems')}
			</a>
		</div>
	{:else}
		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				const productSnapshot = selectedProduct;
				const qtySnapshot = quantity;
				const loc = localeState.current;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						const payload = result.data as {
							movement?: { current_stock?: number };
						} | null;
						const newStock = payload?.movement?.current_stock;
						const unit = productSnapshot ? formatUnit(productSnapshot.unit, loc) : '';
						toastMessage = productSnapshot
							? `${tr('toastStockOutSaved')} ${qtySnapshot} ${unit} · ${productSnapshot.name}${
									newStock !== undefined ? ` (${newStock} ${unit} ${tr('toastStockLeft')})` : ''
								}`
							: tr('toastStockOutSaved');
						quantity = '';
						note = '';
					}
					await update({ reset: false });
				};
			}}
			class="space-y-5 rounded-2xl border border-border-warm bg-surface p-4 shadow-xs sm:p-6"
		>
			{#if form?.error}
				<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink">
					{friendlyError(form.error, localeState.current)}
				</div>
			{/if}

			<div>
				<span class="mb-2 block text-base font-bold text-ink">
					{tr('pickItemLabel')} <span class="text-terracotta">*</span>
				</span>
				<ProductPicker
					products={data.products}
					bind:selectedId
					error={form?.fieldErrors?.product_id ?? ''}
				/>
			</div>

			{#if selectedProduct && selectedBatches.length > 0}
				<div class="rounded-xl border border-border-warm bg-cream/70 p-3.5">
					<p class="mb-2 text-xs font-bold uppercase tracking-wide text-navy">
						{tr('oldestBatchesTitle')}
					</p>
					<ul class="space-y-1.5">
						{#each selectedBatches.slice(0, 4) as batch, idx (batch.id)}
							{@const days = batch.use_before ? daysUntil(batch.use_before) : null}
							<li class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 text-xs">
								<div class="flex items-center gap-2">
									<span class="font-bold text-ink tabular-nums">
										#{idx + 1} · {batch.remaining_quantity} {formatUnit(selectedProduct.unit, localeState.current)}
									</span>
									{#if batch.use_before}
										<span
											class="rounded-full px-2 py-0.5 font-bold {days !== null && days <= 0
												? 'bg-terracotta text-surface'
												: days !== null && days <= 2
													? 'bg-mustard text-ink'
													: 'bg-sage-tint text-sage-ink'}"
										>
											{tr('batchUseBefore')}: {formatShortDate(batch.use_before)}
										</span>
									{:else}
										<span class="text-ink-muted">{tr('batchNoExpiry')}</span>
									{/if}
								</div>
								<span class="text-ink-muted">
									{tr('batchReceived')}: {formatShortDate(batch.received_at)}
								</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			<div>
				<div class="mb-2 flex items-center justify-between gap-2">
					<label for="quantity" class="block text-base font-bold text-ink">
						{tr('qtyOutLabel')} <span class="text-terracotta">*</span>
					</label>
					{#if selectedProduct}
						<span
							class="rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums {Number(
								selectedProduct.current_stock
							) <= 0
								? 'bg-terracotta-tint text-terracotta-ink'
								: 'bg-cream text-ink'}"
						>
							{tr('inStoreLabel')}: {selectedProduct.current_stock} {formatUnit(selectedProduct.unit, localeState.current)}
						</span>
					{/if}
				</div>

				<div class="flex items-stretch gap-2">
					<button
						type="button"
						aria-label={tr('decreaseQty')}
						onclick={() => stepQuantity(-1)}
						class="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border-2 border-border-input bg-cream text-ink hover:bg-cream-dark active:bg-border-warm"
					>
						<Minus class="h-6 w-6" aria-hidden="true" />
					</button>
					<input
						id="quantity"
						name="quantity"
						type="number"
						inputmode="decimal"
						step="any"
						min="0.0001"
						required
						bind:value={quantity}
						placeholder="0"
						class="min-h-[56px] min-w-0 flex-1 rounded-xl border-2 px-3 py-3 text-center text-2xl font-bold text-ink tabular-nums focus:outline-none {exceedsStock
							? 'border-terracotta bg-terracotta-tint/40 focus:border-terracotta'
							: 'border-border-input bg-surface focus:border-navy'}"
					/>
					<button
						type="button"
						aria-label={tr('increaseQty')}
						onclick={() => stepQuantity(1)}
						class="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border-2 border-border-input bg-cream text-ink hover:bg-cream-dark active:bg-border-warm"
					>
						<Plus class="h-6 w-6" aria-hidden="true" />
					</button>
					{#if selectedProduct}
						<span class="inline-flex min-h-[56px] shrink-0 items-center rounded-xl border border-terracotta/30 bg-terracotta-tint px-3.5 text-sm font-bold text-terracotta-ink">
							{formatUnit(selectedProduct.unit, localeState.current)}
						</span>
					{/if}
				</div>
			</div>

			{#if selectedProduct && Number(selectedProduct.current_stock) <= 0}
				<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-xs font-semibold text-terracotta-ink">
					<span>{tr('outOfStockWarn')}</span>
					<a
						href="/stock/in?product={selectedProduct.id}"
						class="inline-flex min-h-[48px] items-center rounded-xl bg-sage px-4 py-2 text-xs font-bold text-surface hover:bg-sage-hover"
					>
						{tr('addStockNowBtn')}
					</a>
				</div>
			{:else if exceedsStock && selectedProduct}
				<p class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-2.5 text-xs font-semibold text-terracotta-ink">
					{tr('notEnoughWarnPrefix')} {selectedProduct.current_stock} {formatUnit(selectedProduct.unit, localeState.current)} {tr('notEnoughWarnSuffix')}
				</p>
			{:else if form?.fieldErrors?.quantity}
				<p class="text-xs font-semibold text-terracotta-ink">
					{friendlyError(form.fieldErrors.quantity, localeState.current)}
				</p>
			{/if}

			<div>
				<span class="mb-2 block text-base font-bold text-ink">
					{tr('reasonLabel')} <span class="text-terracotta">*</span>
				</span>
				<input type="hidden" name="reason" value={reason} />
				<div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
					{#each STOCK_OUT_REASONS as r (r)}
						<button
							type="button"
							onclick={() => (reason = r)}
							class="min-h-[52px] rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-colors {reason ===
							r
								? 'border-terracotta bg-terracotta text-surface'
								: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
						>
							{formatReason(r, localeState.current)}
						</button>
					{/each}
				</div>
				{#if form?.fieldErrors?.reason}
					<p class="mt-1 text-xs font-semibold text-terracotta-ink">
						{friendlyError(form.fieldErrors.reason, localeState.current)}
					</p>
				{/if}
			</div>

			<div>
				<label for="note" class="mb-1.5 block text-sm font-semibold text-ink">
					{tr('noteLabel')} <span class="text-xs font-normal text-ink-muted">{tr('optionalTag')}</span>
				</label>
				<input
					id="note"
					name="note"
					type="text"
					bind:value={note}
					placeholder={tr('noteOutPlaceholder')}
					class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
				/>
			</div>

			<button
				type="submit"
				disabled={submitting || !selectedId || exceedsStock || (selectedProduct ? Number(selectedProduct.current_stock) <= 0 : false)}
				class="sticky bottom-3 z-20 min-h-[56px] w-full rounded-xl bg-terracotta px-5 py-3.5 text-base font-bold text-surface shadow-md transition-colors hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-50 sm:static sm:shadow-xs"
			>
				{submitting ? tr('savingStockOut') : tr('saveStockOutBtn')}
			</button>
		</form>
	{/if}
</div>

<Toast bind:message={toastMessage} />
