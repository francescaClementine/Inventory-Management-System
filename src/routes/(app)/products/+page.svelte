<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import ConfirmDialog from '#lib/components/ConfirmDialog.svelte';
	import type { CategoryItem, ProductRecord } from '#lib/server/products';

	interface PageData {
		products: ProductRecord[];
		categories: CategoryItem[];
		totalCount: number;
		page: number;
		pageSize: number;
		totalPages: number;
		filters: {
			q: string;
			category: string;
			showArchived: boolean;
		};
		isAdmin: boolean;
	}

	let {
		data,
		form
	}: {
		data: PageData;
		form?: { actionError?: string; success?: boolean } | null;
	} = $props();

	let searchQuery = $state('');
	let selectedCategory = $state('');
	let showArchived = $state(false);

	$effect(() => {
		searchQuery = data.filters.q;
		selectedCategory = data.filters.category;
		showArchived = data.filters.showArchived;
	});

	let archiveTarget = $state<ProductRecord | null>(null);
	let dialogOpen = $state(false);
	let archiving = $state(false);
	let restoringId = $state<string | null>(null);
	let archiveFormEl: HTMLFormElement | undefined = $state();

	const isLoadingList = $derived(Boolean(navigating.to?.url.pathname === '/products'));
	const hasActiveFilters = $derived(
		Boolean(data.filters.q || data.filters.category || data.filters.showArchived)
	);

	function buildUrl(next: {
		q?: string;
		category?: string;
		archived?: boolean;
		page?: number;
	}): string {
		const params = new URLSearchParams();
		const qVal = next.q ?? searchQuery.trim();
		const catVal = next.category ?? selectedCategory;
		const archVal = next.archived ?? showArchived;
		const pageVal = next.page ?? 1;

		if (qVal) params.set('q', qVal);
		if (catVal) params.set('category', catVal);
		if (archVal) params.set('archived', '1');
		if (pageVal > 1) params.set('page', String(pageVal));

		const qs = params.toString();
		return qs ? `/products?${qs}` : '/products';
	}

	function applyFilters(e?: SubmitEvent) {
		e?.preventDefault();
		goto(buildUrl({ page: 1 }), { keepFocus: true });
	}

	function openArchiveDialog(product: ProductRecord) {
		archiveTarget = product;
		dialogOpen = true;
	}

	function confirmArchive() {
		if (!archiveTarget || !archiveFormEl) return;
		archiveFormEl.requestSubmit();
	}

	function formatCurrency(val: number): string {
		return `₹${Number(val).toFixed(2)}`;
	}

	function isLowStock(product: ProductRecord): boolean {
		return !product.is_archived && Number(product.current_stock) <= Number(product.low_stock_threshold);
	}
</script>

<div class="space-y-5">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">Products</h1>
			<p class="text-sm text-ink-muted tabular-nums">
				{data.totalCount} {data.totalCount === 1 ? 'item' : 'items'} found
			</p>
		</div>
		{#if data.isAdmin}
			<a
				href="/products/new"
				class="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-surface hover:bg-navy-hover sm:w-auto"
			>
				+ Add product
			</a>
		{/if}
	</div>

	{#if form?.actionError}
		<div class="rounded-lg border border-terracotta/40 bg-terracotta-tint px-3.5 py-2.5 text-sm text-terracotta-ink">
			{form.actionError}
		</div>
	{/if}

	<form
		onsubmit={applyFilters}
		class="grid gap-3 rounded-xl border border-border-warm bg-surface p-3.5 shadow-xs sm:grid-cols-12 sm:items-center"
	>
		<div class="sm:col-span-5">
			<label for="search" class="sr-only">Search by name or SKU</label>
			<input
				id="search"
				type="search"
				bind:value={searchQuery}
				placeholder="Search by name or SKU..."
				class="min-h-[42px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-navy focus:outline-none"
			/>
		</div>

		<div class="sm:col-span-3">
			<label for="category-filter" class="sr-only">Filter by category</label>
			<select
				id="category-filter"
				bind:value={selectedCategory}
				onchange={() => applyFilters()}
				class="min-h-[42px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			>
				<option value="">All categories</option>
				{#each data.categories as cat (cat.id)}
					<option value={cat.id}>{cat.name}</option>
				{/each}
			</select>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-3 sm:col-span-4 sm:justify-end">
			<label class="flex cursor-pointer items-center gap-2 text-sm text-ink">
				<input
					type="checkbox"
					bind:checked={showArchived}
					onchange={() => applyFilters()}
					class="h-4 w-4 rounded border-border-input accent-navy"
				/>
				<span>Show archived</span>
			</label>

			<div class="flex items-center gap-2">
				<button
					type="submit"
					class="min-h-[40px] rounded-lg border border-navy/20 bg-navy px-3.5 py-2 text-sm font-medium text-surface hover:bg-navy-hover"
				>
					Search
				</button>
				{#if hasActiveFilters}
					<a
						href="/products"
						class="inline-flex min-h-[40px] items-center rounded-lg border border-border-input bg-surface px-3 py-2 text-sm font-medium text-ink-muted hover:bg-cream-dark hover:text-ink"
					>
						Reset
					</a>
				{/if}
			</div>
		</div>
	</form>

	{#if isLoadingList}
		<div class="space-y-3">
			{#each [1, 2, 3] as idx (idx)}
				<div class="h-24 animate-pulse rounded-xl border border-border-warm bg-surface p-4"></div>
			{/each}
		</div>
	{:else if data.products.length === 0}
		<div class="rounded-xl border border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-medium text-ink">
				{hasActiveFilters ? 'No products match your filters' : 'No products yet'}
			</p>
			<p class="mt-1 text-sm text-ink-muted">
				{hasActiveFilters
					? 'Try adjusting your search term, category, or archived filter.'
					: data.isAdmin
						? 'Get started by adding your first product.'
						: 'Products added by an admin will appear here.'}
			</p>
			<div class="mt-4 flex justify-center gap-2">
				{#if hasActiveFilters}
					<a
						href="/products"
						class="inline-flex min-h-[44px] items-center rounded-lg border border-border-input bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-cream-dark"
					>
						Clear filters
					</a>
				{/if}
				{#if data.isAdmin && !hasActiveFilters}
					<a
						href="/products/new"
						class="inline-flex min-h-[44px] items-center rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover"
					>
						+ Add product
					</a>
				{/if}
			</div>
		</div>
	{:else}
		<!-- Desktop table -->
		<div class="hidden overflow-x-auto rounded-xl border border-border-warm bg-surface shadow-xs md:block">
			<table class="min-w-full divide-y divide-border-warm text-left text-sm">
				<thead class="bg-cream text-xs font-semibold uppercase tracking-wide text-ink-muted">
					<tr>
						<th class="px-4 py-3">Product</th>
						<th class="px-4 py-3">SKU</th>
						<th class="px-4 py-3">Category</th>
						<th class="px-4 py-3 text-right">Cost</th>
						<th class="px-4 py-3 text-right">Selling</th>
						<th class="px-4 py-3 text-right">Stock</th>
						{#if data.isAdmin}
							<th class="px-4 py-3 text-right">Actions</th>
						{/if}
					</tr>
				</thead>
				<tbody class="divide-y divide-border-warm/70">
					{#each data.products as product (product.id)}
						<tr class={product.is_archived ? 'bg-cream/55 opacity-75' : 'hover:bg-cream/40'}>
							<td class="px-4 py-3">
								<div class="flex items-center gap-3">
									{#if product.image_url}
										<img
											src={product.image_url}
											alt={product.name}
											class="h-10 w-10 shrink-0 rounded-md border border-border-warm object-cover"
										/>
									{:else}
										<div
											class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-warm bg-cream text-xs font-medium text-ink-muted"
										>
											N/A
										</div>
									{/if}
									<div>
										<div class="flex flex-wrap items-center gap-2 font-medium text-ink">
											<span>{product.name}</span>
											{#if isLowStock(product)}
												{#if Number(product.current_stock) <= 0}
													<span
														class="inline-flex items-center rounded-full bg-terracotta px-2 py-0.5 text-xs font-semibold text-surface"
													>
														Out of stock
													</span>
												{:else}
													<span
														class="inline-flex items-center rounded-full bg-mustard px-2 py-0.5 text-xs font-semibold text-ink"
													>
														Low stock
													</span>
												{/if}
											{/if}
											{#if product.is_archived}
												<span
													class="inline-flex items-center rounded-full bg-steel-tint px-2 py-0.5 text-xs font-medium text-steel-ink"
												>
													Archived
												</span>
											{/if}
										</div>
										{#if product.supplier}
											<p class="text-xs text-ink-muted">{product.supplier}</p>
										{/if}
									</div>
								</div>
							</td>
							<td class="px-4 py-3 font-mono text-xs text-ink-muted">{product.sku}</td>
							<td class="px-4 py-3 text-ink-muted">{product.category?.name ?? '—'}</td>
							<td class="px-4 py-3 text-right text-ink-muted tabular-nums">
								{formatCurrency(product.cost_price)}
							</td>
							<td class="px-4 py-3 text-right font-medium text-ink tabular-nums">
								{formatCurrency(product.selling_price)}
							</td>
							<td class="px-4 py-3 text-right tabular-nums">
								<span
									class="font-semibold {Number(product.current_stock) <= 0
										? 'text-terracotta'
										: isLowStock(product)
											? 'text-mustard-ink'
											: 'text-sage-ink'}"
								>
									{product.current_stock} {product.unit}
								</span>
								<div class="text-xs text-ink-muted">min {product.low_stock_threshold}</div>
							</td>
							{#if data.isAdmin}
								<td class="px-4 py-3 text-right">
									<div class="inline-flex items-center gap-2">
										<a
											href="/products/{product.id}/edit"
											class="rounded-md border border-border-input bg-surface px-2.5 py-1 text-xs font-medium text-navy hover:bg-cream-dark"
										>
											Edit
										</a>
										{#if product.is_archived}
											<form
												method="POST"
												action="?/restore"
												use:enhance={() => {
													restoringId = product.id;
													return async ({ update }) => {
														restoringId = null;
														await update();
													};
												}}
											>
												<input type="hidden" name="id" value={product.id} />
												<button
													type="submit"
													disabled={restoringId === product.id}
													class="rounded-md border border-sage/40 bg-sage-tint px-2.5 py-1 text-xs font-medium text-sage-ink hover:bg-sage/20 disabled:opacity-50"
												>
													{restoringId === product.id ? 'Restoring...' : 'Restore'}
												</button>
											</form>
										{:else}
											<button
												type="button"
												onclick={() => openArchiveDialog(product)}
												class="rounded-md border border-terracotta/40 bg-surface px-2.5 py-1 text-xs font-medium text-terracotta-ink hover:bg-terracotta-tint"
											>
												Archive
											</button>
										{/if}
									</div>
								</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<!-- Mobile cards -->
		<div class="space-y-3 md:hidden">
			{#each data.products as product (product.id)}
				<div
					class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs {product.is_archived
						? 'opacity-75'
						: ''}"
				>
					<div class="flex items-start gap-3">
						{#if product.image_url}
							<img
								src={product.image_url}
								alt={product.name}
								class="h-12 w-12 shrink-0 rounded-md border border-border-warm object-cover"
							/>
						{/if}
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-1.5">
								<h2 class="font-semibold text-ink">{product.name}</h2>
								{#if isLowStock(product)}
									{#if Number(product.current_stock) <= 0}
										<span
											class="rounded-full bg-terracotta px-2 py-0.5 text-xs font-semibold text-surface"
										>
											Out of stock
										</span>
									{:else}
										<span
											class="rounded-full bg-mustard px-2 py-0.5 text-xs font-semibold text-ink"
										>
											Low stock
										</span>
									{/if}
								{/if}
								{#if product.is_archived}
									<span
										class="rounded-full bg-steel-tint px-2 py-0.5 text-xs font-medium text-steel-ink"
									>
										Archived
									</span>
								{/if}
							</div>
							<p class="mt-0.5 font-mono text-xs text-ink-muted">
								{product.sku} · {product.category?.name ?? 'Uncategorized'}
							</p>
						</div>
					</div>

					<div class="mt-3 grid grid-cols-3 gap-2 border-t border-border-warm pt-3 text-xs tabular-nums">
						<div>
							<span class="text-ink-muted">Stock</span>
							<p
								class="font-semibold {Number(product.current_stock) <= 0
									? 'text-terracotta'
									: isLowStock(product)
										? 'text-mustard-ink'
										: 'text-sage-ink'}"
							>
								{product.current_stock} {product.unit}
							</p>
						</div>
						<div>
							<span class="text-ink-muted">Cost</span>
							<p class="font-medium text-ink">{formatCurrency(product.cost_price)}</p>
						</div>
						<div>
							<span class="text-ink-muted">Selling</span>
							<p class="font-semibold text-ink">{formatCurrency(product.selling_price)}</p>
						</div>
					</div>

					{#if data.isAdmin}
						<div class="mt-3 flex gap-2 border-t border-border-warm pt-3">
							<a
								href="/products/{product.id}/edit"
								class="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-border-input bg-surface text-xs font-medium text-navy hover:bg-cream-dark"
							>
								Edit
							</a>
							{#if product.is_archived}
								<form
									method="POST"
									action="?/restore"
									class="flex-1"
									use:enhance={() => {
										restoringId = product.id;
										return async ({ update }) => {
											restoringId = null;
											await update();
										};
									}}
								>
									<input type="hidden" name="id" value={product.id} />
									<button
										type="submit"
										disabled={restoringId === product.id}
										class="min-h-[44px] w-full rounded-lg border border-sage/40 bg-sage-tint text-xs font-medium text-sage-ink hover:bg-sage/20 disabled:opacity-50"
									>
										{restoringId === product.id ? 'Restoring...' : 'Restore'}
									</button>
								</form>
							{:else}
								<button
									type="button"
									onclick={() => openArchiveDialog(product)}
									class="min-h-[44px] flex-1 rounded-lg border border-terracotta/40 bg-surface text-xs font-medium text-terracotta-ink hover:bg-terracotta-tint"
								>
									Archive
								</button>
							{/if}
						</div>
					{/if}
				</div>
			{/each}
		</div>

		<!-- Pagination -->
		{#if data.totalPages > 1}
			<div class="flex items-center justify-between border-t border-border-warm pt-4 text-sm">
				<span class="text-ink-muted tabular-nums">
					Page {data.page} of {data.totalPages}
				</span>
				<div class="flex gap-2">
					{#if data.page > 1}
						<a
							href={buildUrl({ page: data.page - 1 })}
							class="inline-flex min-h-[44px] items-center rounded-lg border border-border-input bg-surface px-3.5 py-2 font-medium text-navy hover:bg-cream-dark"
						>
							Previous
						</a>
					{:else}
						<span
							class="inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-border-warm bg-cream-dark/70 px-3.5 py-2 text-ink-muted/70"
						>
							Previous
						</span>
					{/if}

					{#if data.page < data.totalPages}
						<a
							href={buildUrl({ page: data.page + 1 })}
							class="inline-flex min-h-[44px] items-center rounded-lg border border-border-input bg-surface px-3.5 py-2 font-medium text-navy hover:bg-cream-dark"
						>
							Next
						</a>
					{:else}
						<span
							class="inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-border-warm bg-cream-dark/70 px-3.5 py-2 text-ink-muted/70"
						>
							Next
						</span>
					{/if}
				</div>
			</div>
		{/if}
	{/if}
</div>

<form
	bind:this={archiveFormEl}
	method="POST"
	action="?/archive"
	class="hidden"
	use:enhance={() => {
		archiving = true;
		return async ({ update }) => {
			archiving = false;
			dialogOpen = false;
			archiveTarget = null;
			await update();
		};
	}}
>
	<input type="hidden" name="id" value={archiveTarget?.id ?? ''} />
</form>

<ConfirmDialog
	bind:open={dialogOpen}
	title="Archive product?"
	description={archiveTarget
		? `Archive "${archiveTarget.name}" (${archiveTarget.sku})? It will be hidden from the active list and can be restored anytime.`
		: ''}
	confirmLabel="Archive"
	pending={archiving}
	onConfirm={confirmArchive}
/>
