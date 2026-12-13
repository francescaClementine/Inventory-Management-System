<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import { formatCategoryName, formatUnit, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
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
		if (!q) return products.slice(0, 60);
		return products
			.filter((p) => {
				const enName = p.name.toLowerCase();
				const catEn = (p.category?.name ?? '').toLowerCase();
				const catMl = formatCategoryName(p.category?.name, 'ml').toLowerCase();
				return enName.includes(q) || catEn.includes(q) || catMl.includes(q);
			})
			.slice(0, 60);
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
			class="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-navy bg-cream/80 p-3.5"
		>
			<div class="flex min-w-0 flex-1 items-center gap-3">
				<span
					class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-navy ring-1 ring-border-warm"
				>
					<CategoryIcon category={selectedProduct.category?.name} class="h-5 w-5" />
				</span>
				<div class="min-w-0">
					<p class="truncate text-base font-bold text-ink">{selectedProduct.name}</p>
					{#if selectedProduct.category?.name}
						<p class="text-xs font-medium text-ink-muted">
							{formatCategoryName(selectedProduct.category.name, localeState.current)}
						</p>
					{/if}
				</div>
			</div>

			<div class="flex items-center gap-3">
				<div class="text-right">
					<span class="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
						{tr('inStoreLabel')}
					</span>
					<span
						class="text-base font-bold tabular-nums {Number(selectedProduct.current_stock) <= 0
							? 'text-terracotta'
							: Number(selectedProduct.current_stock) <= Number(selectedProduct.low_stock_threshold)
								? 'text-mustard-ink'
								: 'text-sage-ink'}"
					>
						{selectedProduct.current_stock} {formatUnit(selectedProduct.unit, localeState.current)}
					</span>
				</div>

				<button
					type="button"
					onclick={clearSelection}
					class="min-h-[48px] rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
				>
					{tr('changeBtn')}
				</button>
			</div>
		</div>
	{:else}
		<div class="relative">
			<div class="relative">
				<Search
					class="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-ink-muted"
					aria-hidden="true"
				/>
				<input
					type="search"
					aria-label={tr('tapToSearchItem')}
					bind:value={query}
					onfocus={() => (dropdownOpen = true)}
					onkeydown={(e) => {
						if (e.key === 'Escape') dropdownOpen = false;
					}}
					placeholder={tr('tapToSearchItem')}
					autocomplete="off"
					class="min-h-[54px] w-full rounded-xl border-2 border-border-input bg-surface py-3 pr-4 pl-11 text-base font-medium text-ink placeholder:text-ink-muted/80 focus:border-navy focus:outline-none"
				/>
			</div>

			{#if dropdownOpen || !selectedId}
				<div
					class="mt-2 max-h-72 overflow-y-auto rounded-xl border-2 border-border-warm bg-surface shadow-sm"
				>
					{#if filteredProducts.length === 0}
						<p class="p-5 text-center text-sm font-medium text-ink-muted">
							{products.length === 0 ? tr('noActiveItemsTitle') : tr('noMatchingItems')}
						</p>
					{:else}
						<ul class="divide-y divide-border-warm">
							{#each filteredProducts as product (product.id)}
								<li>
									<button
										type="button"
										onclick={() => chooseProduct(product)}
										class="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-cream active:bg-cream-dark"
									>
										<div class="flex min-w-0 flex-1 items-center gap-3">
											<span
												class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cream text-navy"
											>
												<CategoryIcon category={product.category?.name} class="h-4 w-4" />
											</span>
											<div class="min-w-0">
												<p class="truncate text-base font-semibold text-ink">{product.name}</p>
												{#if product.category?.name}
													<p class="truncate text-xs text-ink-muted">
														{formatCategoryName(product.category.name, localeState.current)}
													</p>
												{/if}
											</div>
										</div>
										<span
											class="shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums {Number(
												product.current_stock
											) <= 0
												? 'bg-terracotta text-surface'
												: Number(product.current_stock) <= Number(product.low_stock_threshold)
													? 'bg-mustard text-ink'
													: 'bg-sage-tint text-sage-ink'}"
										>
											{product.current_stock} {formatUnit(product.unit, localeState.current)}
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
		<p class="text-xs font-semibold text-terracotta-ink">{friendlyError(error, localeState.current)}</p>
	{/if}
</div>
