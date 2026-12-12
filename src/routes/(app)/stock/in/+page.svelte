<script lang="ts">
	import { enhance } from '$app/forms';
	import ProductPicker from '#lib/components/ProductPicker.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { STOCK_IN_REASONS } from '#lib/schemas/stock';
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
			movement?: { current_stock?: number; quantity?: number };
		} | null;
	} = $props();

	let selectedId = $state('');
	let quantity = $state('');
	let reason = $state<(typeof STOCK_IN_REASONS)[number]>('purchase');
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
</script>

<div class="mx-auto max-w-xl space-y-5">
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">Stock In</h1>
			<p class="text-sm text-ink-muted">Receive stock or record positive adjustments.</p>
		</div>
		<a
			href="/stock/history"
			class="inline-flex min-h-[40px] items-center rounded-lg border border-border-input bg-surface px-3.5 py-2 text-sm font-medium text-navy hover:bg-cream-dark"
		>
			History
		</a>
	</div>

	{#if data.products.length === 0}
		<div class="rounded-2xl border border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-semibold text-ink">No active products available</p>
			<p class="mt-1 text-sm text-ink-muted">Add or restore a product before recording Stock In.</p>
			<a
				href="/products"
				class="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-border-input bg-surface px-4 py-2 text-sm font-medium text-navy hover:bg-cream-dark"
			>
				Go to Products
			</a>
		</div>
	{:else}
		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				const productSnapshot = selectedProduct;
				const qtySnapshot = quantity;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						const payload = result.data as {
							movement?: { current_stock?: number };
						} | null;
						const newStock = payload?.movement?.current_stock;
						const unit = productSnapshot?.unit ?? '';
						toastMessage = productSnapshot
							? `Added ${qtySnapshot} ${unit} to ${productSnapshot.name}${
									newStock !== undefined ? ` (now ${newStock} ${unit})` : ''
								}.`
							: 'Stock in recorded.';
						quantity = '';
						note = '';
					}
					await update({ reset: false });
				};
			}}
			class="space-y-5 rounded-2xl border border-border-warm bg-surface p-4 shadow-xs sm:p-6"
		>
			{#if form?.error}
				<div class="rounded-xl border border-terracotta/40 bg-terracotta-tint px-4 py-3 text-sm text-terracotta-ink">
					{form.error}
				</div>
			{/if}

			<div>
				<span class="mb-2 block text-sm font-medium text-ink">
					Product <span class="text-terracotta">*</span>
				</span>
				<ProductPicker
					products={data.products}
					bind:selectedId
					error={form?.fieldErrors?.product_id ?? ''}
					onSelect={handleSelect}
				/>
			</div>

			<div>
				<label for="quantity" class="mb-1.5 block text-sm font-medium text-ink">
					Quantity received
					{#if selectedProduct}
						<span class="font-normal text-ink-muted">({selectedProduct.unit})</span>
					{/if}
					<span class="text-terracotta">*</span>
				</label>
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
					class="min-h-[52px] w-full rounded-xl border border-border-input bg-surface px-4 py-3 text-lg font-semibold text-ink tabular-nums focus:border-navy focus:outline-none"
				/>
				{#if form?.fieldErrors?.quantity}
					<p class="mt-1 text-xs font-medium text-terracotta-ink">{form.fieldErrors.quantity}</p>
				{/if}
			</div>

			<div>
				<span class="mb-2 block text-sm font-medium text-ink">Reason</span>
				<input type="hidden" name="reason" value={reason} />
				<div class="grid grid-cols-3 gap-2">
					{#each STOCK_IN_REASONS as r (r)}
						<button
							type="button"
							onclick={() => (reason = r)}
							class="min-h-[46px] rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition-colors {reason ===
							r
								? 'border-sage bg-sage text-surface'
								: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
						>
							{r}
						</button>
					{/each}
				</div>
			</div>

			<div class="grid gap-4 sm:grid-cols-2">
				<div>
					<label for="supplier" class="mb-1.5 block text-sm font-medium text-ink">
						Supplier <span class="text-xs font-normal text-ink-muted">(optional)</span>
					</label>
					<input
						id="supplier"
						name="supplier"
						type="text"
						bind:value={supplier}
						placeholder="e.g. Bharat Fasteners"
						class="min-h-[48px] w-full rounded-xl border border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
					/>
				</div>

				<div>
					<label for="note" class="mb-1.5 block text-sm font-medium text-ink">
						Note <span class="text-xs font-normal text-ink-muted">(optional)</span>
					</label>
					<input
						id="note"
						name="note"
						type="text"
						bind:value={note}
						placeholder="Invoice # or delivery note"
						class="min-h-[48px] w-full rounded-xl border border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
					/>
				</div>
			</div>

			<button
				type="submit"
				disabled={submitting || !selectedId}
				class="sticky bottom-3 z-20 min-h-[54px] w-full rounded-xl bg-sage px-5 py-3.5 text-base font-semibold text-surface shadow-md transition-colors hover:bg-sage-hover disabled:cursor-not-allowed disabled:opacity-50 sm:static sm:shadow-xs"
			>
				{submitting ? 'Recording Stock In...' : 'Record Stock In'}
			</button>
		</form>
	{/if}
</div>

<Toast bind:message={toastMessage} />
