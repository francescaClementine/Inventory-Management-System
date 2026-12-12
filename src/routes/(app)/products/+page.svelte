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
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Products</h1>
			<p class="text-sm text-neutral-500">
				{data.totalCount} {data.totalCount === 1 ? 'item' : 'items'} found
			</p>
		</div>
		{#if data.isAdmin}
			<a
				href="/products/new"
				class="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 sm:w-auto"
			>
				+ Add product
			</a>
		{/if}
	</div>

	{#if form?.actionError}
		<div class="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
			{form.actionError}
		</div>
	{/if}

	<form
		onsubmit={applyFilters}
		class="grid gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs sm:grid-cols-12 sm:items-center"
	>
		<div class="sm:col-span-5">
			<label for="search" class="sr-only">Search by name or SKU</label>
			<input
				id="search"
				type="search"
				bind:value={searchQuery}
				placeholder="Search by name or SKU..."
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
		</div>

		<div class="sm:col-span-3">
			<label for="category-filter" class="sr-only">Filter by category</label>
			<select
				id="category-filter"
				bind:value={selectedCategory}
				onchange={() => applyFilters()}
				class="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			>
				<option value="">All categories</option>
				{#each data.categories as cat (cat.id)}
					<option value={cat.id}>{cat.name}</option>
				{/each}
			</select>
		</div>

		<div class="flex items-center justify-between gap-3 sm:col-span-4 sm:justify-end">
			<label class="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
				<input
					type="checkbox"
					bind:checked={showArchived}
					onchange={() => applyFilters()}
					class="h-4 w-4 rounded border-neutral-300"
				/>
				<span>Show archived</span>
			</label>

			<div class="flex items-center gap-2">
				<button
					type="submit"
					class="min-h-[40px] rounded-lg border border-neutral-300 bg-neutral-100 px-3.5 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-200"
				>
					Search
				</button>
				{#if hasActiveFilters}
					<a
						href="/products"
						class="inline-flex min-h-[40px] items-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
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
				<div class="h-24 animate-pulse rounded-xl border border-neutral-200 bg-white p-4"></div>
			{/each}
		</div>
	{:else if data.products.length === 0}
		<div class="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
			<p class="text-base font-medium text-neutral-900">
				{hasActiveFilters ? 'No products match your filters' : 'No products yet'}
			</p>
			<p class="mt-1 text-sm text-neutral-500">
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
						class="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
					>
						Clear filters
					</a>
				{/if}
				{#if data.isAdmin && !hasActiveFilters}
					<a
						href="/products/new"
						class="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
					>
						+ Add product
					</a>
				{/if}
			</div>
		</div>
	{:else}
		<!-- Desktop table -->
		<div class="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-xs md:block">
			<table class="min-w-full divide-y divide-neutral-200 text-left text-sm">
				<thead class="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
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
				<tbody class="divide-y divide-neutral-100">
					{#each data.products as product (product.id)}
						<tr class={product.is_archived ? 'bg-neutral-50/70 opacity-75' : 'hover:bg-neutral-50/50'}>
							<td class="px-4 py-3">
								<div class="flex items-center gap-3">
									{#if product.image_url}
										<img
											src={product.image_url}
											alt={product.name}
											class="h-10 w-10 shrink-0 rounded-md border border-neutral-200 object-cover"
										/>
									{:else}
										<div
											class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-xs font-medium text-slate-600"
										>
											N/A
										</div>
									{/if}
									<div>
										<div class="flex flex-wrap items-center gap-2 font-medium text-slate-900">
											<span>{product.name}</span>
											{#if isLowStock(product)}
												{#if Number(product.current_stock) <= 0}
													<span
														class="inline-flex items-center rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800"
													>
														Out of stock
													</span>
												{:else}
													<span
														class="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900"
													>
														Low stock
													</span>
												{/if}
											{/if}
											{#if product.is_archived}
												<span
													class="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700"
												>
													Archived
												</span>
											{/if}
										</div>
										{#if product.supplier}
											<p class="text-xs text-slate-600">{product.supplier}</p>
										{/if}
									</div>
								</div>
							</td>
							<td class="px-4 py-3 font-mono text-xs text-slate-600">{product.sku}</td>
							<td class="px-4 py-3 text-slate-700">{product.category?.name ?? '—'}</td>
							<td class="px-4 py-3 text-right text-slate-700 tabular-nums">
								{formatCurrency(product.cost_price)}
							</td>
							<td class="px-4 py-3 text-right font-medium text-slate-900 tabular-nums">
								{formatCurrency(product.selling_price)}
							</td>
							<td class="px-4 py-3 text-right tabular-nums">
								<span
									class="font-medium {Number(product.current_stock) <= 0
										? 'text-red-800'
										: isLowStock(product)
											? 'text-amber-900'
											: 'text-slate-900'}"
								>
									{product.current_stock} {product.unit}
								</span>
								<div class="text-xs text-slate-600">min {product.low_stock_threshold}</div>
							</td>
							{#if data.isAdmin}
								<td class="px-4 py-3 text-right">
									<div class="inline-flex items-center gap-2">
										<a
											href="/products/{product.id}/edit"
											class="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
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
													class="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
												>
													{restoringId === product.id ? 'Restoring...' : 'Restore'}
												</button>
											</form>
										{:else}
											<button
												type="button"
												onclick={() => openArchiveDialog(product)}
												class="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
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
					class="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs {product.is_archived
						? 'opacity-75'
						: ''}"
				>
					<div class="flex items-start gap-3">
						{#if product.image_url}
							<img
								src={product.image_url}
								alt={product.name}
								class="h-12 w-12 shrink-0 rounded-md border border-neutral-200 object-cover"
							/>
						{/if}
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-1.5">
								<h2 class="font-semibold text-slate-900">{product.name}</h2>
								{#if isLowStock(product)}
									{#if Number(product.current_stock) <= 0}
										<span
											class="rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800"
										>
											Out of stock
										</span>
									{:else}
										<span
											class="rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900"
										>
											Low stock
										</span>
									{/if}
								{/if}
								{#if product.is_archived}
									<span
										class="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-700"
									>
										Archived
									</span>
								{/if}
							</div>
							<p class="mt-0.5 font-mono text-xs text-neutral-500">
								{product.sku} · {product.category?.name ?? 'Uncategorized'}
							</p>
						</div>
					</div>

					<div class="mt-3 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3 text-xs">
						<div>
							<span class="text-neutral-500">Stock</span>
							<p class="font-semibold {isLowStock(product) ? 'text-red-600' : 'text-neutral-900'}">
								{product.current_stock} {product.unit}
							</p>
						</div>
						<div>
							<span class="text-neutral-500">Cost</span>
							<p class="font-medium text-neutral-800">{formatCurrency(product.cost_price)}</p>
						</div>
						<div>
							<span class="text-neutral-500">Selling</span>
							<p class="font-semibold text-neutral-900">{formatCurrency(product.selling_price)}</p>
						</div>
					</div>

					{#if data.isAdmin}
						<div class="mt-3 flex gap-2 border-t border-neutral-100 pt-3">
							<a
								href="/products/{product.id}/edit"
								class="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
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
										class="min-h-[44px] w-full rounded-lg border border-emerald-300 bg-emerald-50 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
									>
										{restoringId === product.id ? 'Restoring...' : 'Restore'}
									</button>
								</form>
							{:else}
								<button
									type="button"
									onclick={() => openArchiveDialog(product)}
									class="min-h-[44px] flex-1 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50"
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
			<div class="flex items-center justify-between border-t border-neutral-200 pt-4 text-sm">
				<span class="text-neutral-500 tabular-nums">
					Page {data.page} of {data.totalPages}
				</span>
				<div class="flex gap-2">
					{#if data.page > 1}
						<a
							href={buildUrl({ page: data.page - 1 })}
							class="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-medium text-neutral-700 hover:bg-neutral-50"
						>
							Previous
						</a>
					{:else}
						<span
							class="inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2 text-slate-500"
						>
							Previous
						</span>
					{/if}

					{#if data.page < data.totalPages}
						<a
							href={buildUrl({ page: data.page + 1 })}
							class="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
						>
							Next
						</a>
					{:else}
						<span
							class="inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2 text-slate-500"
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
