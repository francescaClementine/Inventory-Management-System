<script lang="ts">
	import { enhance } from '$app/forms';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import ProductPicker from '#lib/components/ProductPicker.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { STOCK_IN_REASONS } from '#lib/schemas/stock';
	import { formatReason, formatUnit, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { ActiveProductOption } from '#lib/server/stock';

	let {
		data,
		form
	}: {
		data: { products: ActiveProductOption[]; preselectedId: string };
		form?: {
			success?: boolean;
			error?: string;
			fieldErrors?: Record<string, string>;
			values?: Record<string, string>;
			movement?: { current_stock?: number; quantity?: number; use_before?: string | null };
		} | null;
	} = $props();

	let selectedId = $state('');
	let quantity = $state('');
	let reason = $state<(typeof STOCK_IN_REASONS)[number]>('purchase');
	let useBefore = $state('');
	let supplier = $state('');
	let note = $state('');
	let submitting = $state(false);
	let toastMessage = $state('');

	$effect(() => {
		if (!selectedId && data.preselectedId) {
			selectedId = data.preselectedId;
			const found = data.products.find((p) => p.id === data.preselectedId);
			if (found?.supplier && !supplier) {
				supplier = found.supplier;
			}
		}
	});

	const selectedProduct = $derived(data.products.find((p) => p.id === selectedId) ?? null);

	function handleSelect(product: ActiveProductOption) {
		if (!supplier && product.supplier) {
			supplier = product.supplier;
		}
	}

	function stepQuantity(delta: number) {
		const unit = selectedProduct?.unit;
		const step = unit === 'g' || unit === 'ml' ? 50 : 1;
		const cur = Number(quantity || 0);
		const safeCur = Number.isFinite(cur) ? cur : 0;
		const next = Math.max(0, Math.round((safeCur + delta * step) * 1000) / 1000);
		quantity = next === 0 ? '' : String(next);
	}

	function isoOffsetDays(days: number): string {
		const now = new Date();
		const ist = new Date(now.getTime() + 330 * 60 * 1000 + days * 86400000);
		return ist.toISOString().slice(0, 10);
	}
</script>

<div class="mx-auto max-w-xl space-y-5">
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('stockInTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('stockInSub')}</p>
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
			<p class="mt-1 text-sm text-ink-muted">{tr('noActiveItemsInSub')}</p>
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
							movement?: { current_stock?: number; use_before?: string | null };
						} | null;
						const newStock = payload?.movement?.current_stock;
						const exp = payload?.movement?.use_before;
						const unit = productSnapshot ? formatUnit(productSnapshot.unit, loc) : '';
						toastMessage = productSnapshot
							? `${tr('toastStockInAdded')} ${qtySnapshot} ${unit} · ${productSnapshot.name}${
									newStock !== undefined ? ` (${newStock} ${unit} ${tr('toastStockNow')})` : ''
								}${exp ? ` · ${tr('toastUseBefore')} ${exp}` : ''}`
							: tr('toastStockInAdded');
						quantity = '';
						useBefore = '';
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
					onSelect={handleSelect}
				/>
			</div>

			<div>
				<label for="quantity" class="mb-2 block text-base font-bold text-ink">
					{tr('qtyAddedLabel')} <span class="text-terracotta">*</span>
				</label>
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
						class="min-h-[56px] min-w-0 flex-1 rounded-xl border-2 border-border-input bg-surface px-3 py-3 text-center text-2xl font-bold text-ink tabular-nums focus:border-navy focus:outline-none"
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
						<span class="inline-flex min-h-[56px] shrink-0 items-center rounded-xl border border-sage/30 bg-sage-tint px-3.5 text-sm font-bold text-sage-ink">
							{formatUnit(selectedProduct.unit, localeState.current)}
						</span>
					{/if}
				</div>
				{#if form?.fieldErrors?.quantity}
					<p class="mt-1.5 text-xs font-semibold text-terracotta-ink">
						{friendlyError(form.fieldErrors.quantity, localeState.current)}
					</p>
				{/if}
			</div>

			<div>
				<span class="mb-2 block text-base font-bold text-ink">{tr('reasonLabel')}</span>
				<input type="hidden" name="reason" value={reason} />
				<div class="grid grid-cols-2 gap-2.5">
					{#each STOCK_IN_REASONS as r (r)}
						<button
							type="button"
							onclick={() => (reason = r)}
							class="min-h-[52px] rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-colors {reason ===
							r
								? 'border-sage bg-sage text-surface'
								: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
						>
							{formatReason(r, localeState.current)}
						</button>
					{/each}
				</div>
			</div>

			<div>
				<label for="use_before" class="mb-2 block text-base font-bold text-ink">
					{tr('useBeforeLabel')} <span class="text-xs font-normal text-ink-muted">{tr('optionalTag')}</span>
				</label>
				<div class="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
					<button
						type="button"
						onclick={() => (useBefore = '')}
						class="min-h-[48px] rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors {useBefore ===
						''
							? 'border-navy bg-navy text-surface'
							: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
					>
						{tr('useBeforeClear')}
					</button>
					<button
						type="button"
						onclick={() => (useBefore = isoOffsetDays(0))}
						class="min-h-[48px] rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors {useBefore ===
						isoOffsetDays(0)
							? 'border-terracotta bg-terracotta text-surface'
							: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
					>
						{tr('useBeforeToday')}
					</button>
					<button
						type="button"
						onclick={() => (useBefore = isoOffsetDays(2))}
						class="min-h-[48px] rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors {useBefore ===
						isoOffsetDays(2)
							? 'border-mustard bg-mustard text-ink'
							: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
					>
						{tr('useBefore2d')}
					</button>
					<button
						type="button"
						onclick={() => (useBefore = isoOffsetDays(7))}
						class="min-h-[48px] rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors {useBefore ===
						isoOffsetDays(7)
							? 'border-sage bg-sage text-surface'
							: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
					>
						{tr('useBefore7d')}
					</button>
				</div>
				<input
					id="use_before"
					name="use_before"
					type="date"
					bind:value={useBefore}
					class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
				/>
				{#if form?.fieldErrors?.use_before}
					<p class="mt-1 text-xs font-semibold text-terracotta-ink">
						{friendlyError(form.fieldErrors.use_before, localeState.current)}
					</p>
				{/if}
			</div>

			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="supplier" class="mb-1.5 block text-sm font-semibold text-ink">
						{tr('supplierLabel')} <span class="text-xs font-normal text-ink-muted">{tr('optionalTag')}</span>
					</label>
					<input
						id="supplier"
						name="supplier"
						type="text"
						bind:value={supplier}
						placeholder={tr('supplierShopPlaceholder')}
						class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
					/>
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
						placeholder={tr('noteInPlaceholder')}
						class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
					/>
				</div>
			</div>

			<button
				type="submit"
				disabled={submitting || !selectedId}
				class="sticky bottom-3 z-20 min-h-[56px] w-full rounded-xl bg-sage px-5 py-3.5 text-base font-bold text-surface shadow-md transition-colors hover:bg-sage-hover disabled:cursor-not-allowed disabled:opacity-50 sm:static sm:shadow-xs"
			>
				{submitting ? tr('savingStockIn') : tr('saveStockInBtn')}
			</button>
		</form>
	{/if}
</div>

<Toast bind:message={toastMessage} />
