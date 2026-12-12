<script lang="ts">
	import type { ActiveProductOption } from '#lib/server/stock';

	let {
		products,
		selectedId = $bindable(''),
		name = 'product_id',
		error = '',
		onSelect
	}: {
		products: ActiveProductOption[];
		selectedId: string;
		name?: string;
		error?: string;
		onSelect?: (product: ActiveProductOption) => void;
	} = $props();

	let query = $state('');
	let dropdownOpen = $state(false);

	const selectedProduct = $derived(products.find((p) => p.id === selectedId) ?? null);

	const filteredProducts = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return products.slice(0, 50);
		return products
			.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
			.slice(0, 50);
	});

	function chooseProduct(product: ActiveProductOption) {
		selectedId = product.id;
		query = '';
		dropdownOpen = false;
		onSelect?.(product);
	}

	function clearSelection() {
		selectedId = '';
		query = '';
		dropdownOpen = true;
	}
</script>

<div class="space-y-2">
	<input type="hidden" {name} value={selectedId} />

	{#if selectedProduct && !dropdownOpen}
		<div
			class="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-neutral-900 bg-neutral-50 p-3.5"
		>
			<div class="min-w-0 flex-1">
				<p class="truncate text-base font-semibold text-neutral-900">{selectedProduct.name}</p>
				<p class="font-mono text-xs text-neutral-500">{selectedProduct.sku}</p>
			</div>

			<div class="flex items-center gap-3">
				<div class="text-right">
					<span class="block text-[11px] font-medium uppercase tracking-wide text-neutral-500">
						Current stock
					</span>
					<span
						class="text-base font-bold tabular-nums {Number(selectedProduct.current_stock) <= 0
							? 'text-red-800'
							: Number(selectedProduct.current_stock) <= Number(selectedProduct.low_stock_threshold)
								? 'text-amber-900'
								: 'text-slate-900'}"
					>
						{selectedProduct.current_stock} {selectedProduct.unit}
					</span>
				</div>

				<button
					type="button"
					onclick={clearSelection}
					class="min-h-[44px] rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
				>
					Change
				</button>
			</div>
		</div>
	{:else}
		<div class="relative">
			<input
				type="search"
				aria-label="Search product by name or SKU"
				bind:value={query}
				onfocus={() => (dropdownOpen = true)}
				onkeydown={(e) => {
					if (e.key === 'Escape') dropdownOpen = false;
				}}
				placeholder="Search product by name or SKU..."
				autocomplete="off"
				class="min-h-[48px] w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>

			{#if dropdownOpen || !selectedId}
				<div
					class="mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-neutral-200 bg-white shadow-sm"
				>
					{#if filteredProducts.length === 0}
						<p class="p-4 text-center text-sm text-neutral-500">
							{products.length === 0 ? 'No active products available.' : 'No matching products.'}
						</p>
					{:else}
						<ul class="divide-y divide-neutral-100">
							{#each filteredProducts as product (product.id)}
								<li>
									<button
										type="button"
										onclick={() => chooseProduct(product)}
										class="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50 active:bg-neutral-100"
									>
										<div class="min-w-0 flex-1">
											<p class="truncate text-sm font-medium text-neutral-900">{product.name}</p>
											<p class="font-mono text-xs text-neutral-500">{product.sku}</p>
										</div>
										<span
											class="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums {Number(
												product.current_stock
											) <= 0
												? 'border border-red-200 bg-red-100 text-red-800'
												: Number(product.current_stock) <= Number(product.low_stock_threshold)
													? 'border border-amber-200 bg-amber-100 text-amber-900'
													: 'bg-slate-100 text-slate-800'}"
										>
											{product.current_stock} {product.unit}
										</span>
									</button>
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{/if}
		</div>
	{/if}

	{#if error}
		<p class="text-xs font-medium text-red-600">{error}</p>
	{/if}
</div>
