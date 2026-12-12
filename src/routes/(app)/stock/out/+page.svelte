<script lang="ts">
	import { enhance } from '$app/forms';
	import ProductPicker from '#lib/components/ProductPicker.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { STOCK_OUT_REASONS } from '#lib/schemas/stock';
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
	let reason = $state<(typeof STOCK_OUT_REASONS)[number]>('sale');
	let note = $state('');
	let submitting = $state(false);
	let toastMessage = $state('');

	$effect(() => {
		if (!selectedId && data.preselectedId) {
			selectedId = data.preselectedId;
		}
	});

	const selectedProduct = $derived(data.products.find((p) => p.id === selectedId) ?? null);
	const numericQty = $derived(Number(quantity));
	const exceedsStock = $derived(
		Boolean(
			selectedProduct &&
				Number.isFinite(numericQty) &&
				numericQty > 0 &&
				numericQty > Number(selectedProduct.current_stock)
		)
	);
</script>

<div class="mx-auto max-w-xl space-y-5">
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Stock Out</h1>
			<p class="text-sm text-neutral-500">Deduct stock for sales, damage, or returns.</p>
		</div>
		<a
			href="/stock/history"
			class="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
		>
			History
		</a>
	</div>

	{#if data.products.length === 0}
		<div class="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
			<p class="text-base font-semibold text-neutral-900">No active products available</p>
			<p class="mt-1 text-sm text-neutral-500">Add or restore a product before recording Stock Out.</p>
			<a
				href="/products"
				class="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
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
						? `Removed ${qtySnapshot} ${unit} from ${productSnapshot.name}${
								newStock !== undefined ? ` (${newStock} ${unit} left)` : ''
							}.`
						: 'Stock out recorded.';
					quantity = '';
					note = '';
				}
				await update({ reset: false });
			};
		}}
		class="space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs sm:p-6"
	>
		{#if form?.error}
			<div class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
				{form.error}
			</div>
		{/if}

		<div>
			<span class="mb-2 block text-sm font-medium text-neutral-800">
				Product <span class="text-red-600">*</span>
			</span>
			<ProductPicker
				products={data.products}
				bind:selectedId
				error={form?.fieldErrors?.product_id ?? ''}
			/>
		</div>

		<div class="grid gap-3 sm:grid-cols-3 sm:items-end">
			<div class="sm:col-span-2">
				<label for="quantity" class="mb-1.5 block text-sm font-medium text-neutral-800">
					Quantity out
					{#if selectedProduct}
						<span class="font-normal text-neutral-500">({selectedProduct.unit})</span>
					{/if}
					<span class="text-red-600">*</span>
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
					class="min-h-[52px] w-full rounded-xl border px-4 py-3 text-lg font-semibold text-neutral-900 focus:outline-none {exceedsStock
						? 'border-red-500 bg-red-50/40 focus:border-red-600'
						: 'border-neutral-300 focus:border-neutral-900'}"
				/>
			</div>

			<div
				class="rounded-xl border px-3.5 py-2.5 {selectedProduct &&
				Number(selectedProduct.current_stock) <= 0
					? 'border-red-200 bg-red-50'
					: 'border-neutral-200 bg-neutral-50'}"
			>
				<span class="block text-[11px] font-medium uppercase tracking-wide text-neutral-500">
					Available
				</span>
				<span class="text-base font-bold text-neutral-900">
					{selectedProduct ? `${selectedProduct.current_stock} ${selectedProduct.unit}` : '—'}
				</span>
			</div>
		</div>

		{#if selectedProduct && Number(selectedProduct.current_stock) <= 0}
			<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
				<span>This item is out of stock. Record a Stock In first.</span>
				<a
					href="/stock/in?product={selectedProduct.id}"
					class="rounded-lg bg-emerald-700 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-800"
				>
					+ Stock In
				</a>
			</div>
		{:else if exceedsStock && selectedProduct}
			<p class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
				Insufficient stock: only {selectedProduct.current_stock} {selectedProduct.unit} available.
			</p>
		{:else if form?.fieldErrors?.quantity}
			<p class="text-xs font-medium text-red-600">{form.fieldErrors.quantity}</p>
		{/if}

		<div>
			<span class="mb-2 block text-sm font-medium text-neutral-800">
				Reason <span class="text-red-600">*</span>
			</span>
			<input type="hidden" name="reason" value={reason} />
			<div class="grid grid-cols-3 gap-2">
				{#each STOCK_OUT_REASONS as r (r)}
					<button
						type="button"
						onclick={() => (reason = r)}
						class="min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition-colors {reason ===
						r
							? 'border-red-700 bg-red-700 text-white'
							: 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'}"
					>
						{r}
					</button>
				{/each}
			</div>
			{#if form?.fieldErrors?.reason}
				<p class="mt-1 text-xs font-medium text-red-600">{form.fieldErrors.reason}</p>
			{/if}
		</div>

		<div>
			<label for="note" class="mb-1.5 block text-sm font-medium text-neutral-800">
				Note <span class="text-xs font-normal text-neutral-500">(optional)</span>
			</label>
			<input
				id="note"
				name="note"
				type="text"
				bind:value={note}
				placeholder="Order ref, kitchen shift, or spoilage note"
				class="min-h-[48px] w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none sm:text-sm"
			/>
		</div>

		<button
			type="submit"
			disabled={submitting || !selectedId || exceedsStock || (selectedProduct ? Number(selectedProduct.current_stock) <= 0 : false)}
			class="sticky bottom-3 z-20 min-h-[54px] w-full rounded-xl bg-red-700 px-5 py-3.5 text-base font-semibold text-white shadow-md transition-colors hover:bg-red-800 active:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50 sm:static sm:shadow-xs"
		>
			{submitting ? 'Recording Stock Out...' : 'Record Stock Out'}
		</button>
	</form>
	{/if}
</div>

<Toast bind:message={toastMessage} />
