<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog.svelte';
	import { formatCategoryName, formatUnit, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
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

	function formatPrice(val: number): string {
		const n = Number(val);
		return n > 0 ? `₹${n.toFixed(2)}` : '—';
	}

	function isLowStock(product: ProductRecord): boolean {
		return !product.is_archived && Number(product.current_stock) <= Number(product.low_stock_threshold);
	}
</script>

<div class="space-y-5">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('itemsTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted tabular-nums">
				{data.totalCount} {data.totalCount === 1 ? tr('itemSingular') : tr('itemPlural')} {tr('foundSuffix')}
			</p>
		</div>
		{#if data.isAdmin}
			<a
				href="/products/new"
				class="inline-flex min-h-[50px] w-full items-center justify-center rounded-xl bg-navy px-5 py-2.5 text-base font-bold text-surface hover:bg-navy-hover sm:w-auto sm:text-sm"
			>
				{tr('addItem')}
			</a>
		{/if}
	</div>

	{#if form?.actionError}
		<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink">
			{friendlyError(form.actionError, localeState.current)}
		</div>
	{/if}

	<form
		onsubmit={applyFilters}
		class="grid gap-3 rounded-xl border border-border-warm bg-surface p-3.5 shadow-xs sm:grid-cols-12 sm:items-center"
	>
		<div class="sm:col-span-5">
			<label for="search" class="sr-only">{tr('searchItemsPlaceholder')}</label>
			<input
				id="search"
				type="search"
				bind:value={searchQuery}
				placeholder={tr('searchItemsPlaceholder')}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2 text-base text-ink placeholder:text-ink-muted/75 focus:border-navy focus:outline-none sm:text-sm"
			/>
		</div>

		<div class="sm:col-span-3">
			<label for="category-filter" class="sr-only">{tr('categoryLabel')}</label>
			<select
				id="category-filter"
				bind:value={selectedCategory}
				onchange={() => applyFilters()}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
			>
				<option value="">{tr('allCategories')}</option>
				{#each data.categories as cat (cat.id)}
					<option value={cat.id}>{formatCategoryName(cat.name, localeState.current)}</option>
				{/each}
			</select>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-2 sm:col-span-4 sm:justify-end">
			<label class="flex min-h-[48px] cursor-pointer items-center gap-2 px-1 text-sm font-medium text-ink">
				<input
					type="checkbox"
					bind:checked={showArchived}
					onchange={() => applyFilters()}
					class="h-5 w-5 rounded border-border-input accent-navy"
				/>
				<span>{tr('showArchived')}</span>
			</label>

			<div class="flex items-center gap-2">
				<button
					type="submit"
					class="min-h-[48px] rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover"
				>
					{tr('search')}
				</button>
				{#if hasActiveFilters}
					<a
						href="/products"
						class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-cream-dark"
					>
						{tr('reset')}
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
		<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-bold text-ink">
				{hasActiveFilters ? tr('noItemsMatchTitle') : tr('noItemsYetTitle')}
			</p>
			<p class="mt-1 text-sm text-ink-muted">
				{hasActiveFilters
					? tr('noItemsMatchSub')
					: data.isAdmin
						? tr('noItemsYetOwner')
						: tr('noItemsYetStaff')}
			</p>
			<div class="mt-5 flex justify-center gap-2">
				{#if hasActiveFilters}
					<a
						href="/products"
						class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream-dark"
					>
						{tr('clearFilters')}
					</a>
				{/if}
				{#if data.isAdmin && !hasActiveFilters}
					<a
						href="/products/new"
						class="inline-flex min-h-[48px] items-center rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-surface hover:bg-navy-hover"
					>
						{tr('addItem')}
					</a>
				{/if}
			</div>
		</div>
	{:else}
		<div class="hidden overflow-x-auto rounded-xl border border-border-warm bg-surface shadow-xs md:block">
			<table class="min-w-full divide-y divide-border-warm text-left text-sm">
				<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
					<tr>
						<th class="px-4 py-3.5">{tr('colItem')}</th>
						<th class="px-4 py-3.5">{tr('colCategory')}</th>
						<th class="px-4 py-3.5 text-right">{tr('colPriceUnit')}</th>
						<th class="px-4 py-3.5 text-right">{tr('colStock')}</th>
						{#if data.isAdmin}
							<th class="px-4 py-3.5 text-right">{tr('colActions')}</th>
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
											class="h-11 w-11 shrink-0 rounded-lg border border-border-warm object-cover"
										/>
									{:else}
										<div
											class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-warm bg-cream text-navy"
										>
											<CategoryIcon category={product.category?.name} class="h-5 w-5" />
										</div>
									{/if}
									<div>
										<div class="flex flex-wrap items-center gap-2 font-semibold text-ink">
											<span>{product.name}</span>
											{#if isLowStock(product)}
												{#if Number(product.current_stock) <= 0}
													<span
														class="inline-flex items-center rounded-full bg-terracotta px-2.5 py-0.5 text-xs font-bold text-surface"
													>
														{tr('outOfStock')}
													</span>
												{:else}
													<span
														class="inline-flex items-center rounded-full bg-mustard px-2.5 py-0.5 text-xs font-bold text-ink"
													>
														{tr('lowStock')}
													</span>
												{/if}
											{/if}
											{#if product.is_archived}
												<span
													class="inline-flex items-center rounded-full bg-steel-tint px-2.5 py-0.5 text-xs font-semibold text-steel-ink"
												>
													{tr('archivedBadge')}
												</span>
											{/if}
										</div>
										{#if product.supplier}
											<p class="text-xs font-medium text-ink-muted">{product.supplier}</p>
										{/if}
									</div>
								</div>
							</td>
							<td class="px-4 py-3 text-ink-muted">
								<span class="inline-flex items-center gap-1.5 font-medium">
									<CategoryIcon category={product.category?.name} class="h-4 w-4 text-navy" />
									<span>{formatCategoryName(product.category?.name, localeState.current)}</span>
								</span>
							</td>
							<td class="px-4 py-3 text-right font-medium text-ink-muted tabular-nums">
								{formatPrice(product.cost_price)}
							</td>
							<td class="px-4 py-3 text-right tabular-nums">
								<span
									class="font-bold {Number(product.current_stock) <= 0
										? 'text-terracotta'
										: isLowStock(product)
											? 'text-mustard-ink'
											: 'text-sage-ink'}"
								>
									{product.current_stock} {formatUnit(product.unit, localeState.current)}
								</span>
								<div class="text-xs font-medium text-ink-muted">
									{tr('alertAtLabel')} {product.low_stock_threshold}
								</div>
							</td>
							{#if data.isAdmin}
								<td class="px-4 py-3 text-right">
									<div class="inline-flex items-center gap-2">
										<a
											href="/products/{product.id}/edit"
											class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-3.5 py-2 text-xs font-bold text-navy hover:bg-cream-dark"
										>
											{tr('edit')}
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
													class="min-h-[48px] rounded-xl border-2 border-sage/50 bg-sage-tint px-3.5 py-2 text-xs font-bold text-sage-ink hover:bg-sage/20 disabled:opacity-50"
												>
													{restoringId === product.id ? tr('restoring') : tr('restore')}
												</button>
											</form>
										{:else}
											<button
												type="button"
												onclick={() => openArchiveDialog(product)}
												class="min-h-[48px] rounded-xl border-2 border-terracotta/50 bg-surface px-3.5 py-2 text-xs font-bold text-terracotta-ink hover:bg-terracotta-tint"
											>
												{tr('archive')}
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

		<div class="space-y-3 md:hidden">
			{#each data.products as product (product.id)}
				<div
					class="rounded-2xl border border-border-warm bg-surface p-4 shadow-xs {product.is_archived
						? 'opacity-75'
						: ''}"
				>
					<div class="flex items-start gap-3">
						{#if product.image_url}
							<img
								src={product.image_url}
								alt={product.name}
								class="h-12 w-12 shrink-0 rounded-lg border border-border-warm object-cover"
							/>
						{:else}
							<div
								class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-warm bg-cream text-navy"
							>
								<CategoryIcon category={product.category?.name} class="h-5 w-5" />
							</div>
						{/if}
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-1.5">
								<h2 class="text-base font-bold text-ink">{product.name}</h2>
								{#if isLowStock(product)}
									{#if Number(product.current_stock) <= 0}
										<span
											class="rounded-full bg-terracotta px-2.5 py-0.5 text-xs font-bold text-surface"
										>
											{tr('outOfStock')}
										</span>
									{:else}
										<span
											class="rounded-full bg-mustard px-2.5 py-0.5 text-xs font-bold text-ink"
										>
											{tr('lowStock')}
										</span>
									{/if}
								{/if}
								{#if product.is_archived}
									<span
										class="rounded-full bg-steel-tint px-2.5 py-0.5 text-xs font-semibold text-steel-ink"
									>
										{tr('archivedBadge')}
									</span>
								{/if}
							</div>
							<p class="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted">
								<span>{formatCategoryName(product.category?.name, localeState.current)}</span>
								{#if product.supplier}
									<span>· {product.supplier}</span>
								{/if}
							</p>
						</div>
					</div>

					<div class="mt-3 grid grid-cols-2 gap-2 border-t border-border-warm pt-3 text-sm tabular-nums">
						<div>
							<span class="text-xs font-medium text-ink-muted">{tr('colStock')}</span>
							<p
								class="font-bold {Number(product.current_stock) <= 0
									? 'text-terracotta'
									: isLowStock(product)
										? 'text-mustard-ink'
										: 'text-sage-ink'}"
							>
								{product.current_stock} {formatUnit(product.unit, localeState.current)}
							</p>
						</div>
						<div>
							<span class="text-xs font-medium text-ink-muted">{tr('colPriceUnit')}</span>
							<p class="font-semibold text-ink">{formatPrice(product.cost_price)}</p>
						</div>
					</div>

					{#if data.isAdmin}
						<div class="mt-3 flex gap-2 border-t border-border-warm pt-3">
							<a
								href="/products/{product.id}/edit"
								class="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border-2 border-border-input bg-surface text-sm font-bold text-navy hover:bg-cream-dark"
							>
								{tr('edit')}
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
										class="min-h-[48px] w-full rounded-xl border-2 border-sage/50 bg-sage-tint text-sm font-bold text-sage-ink hover:bg-sage/20 disabled:opacity-50"
									>
										{restoringId === product.id ? tr('restoring') : tr('restore')}
									</button>
								</form>
							{:else}
								<button
									type="button"
									onclick={() => openArchiveDialog(product)}
									class="min-h-[48px] flex-1 rounded-xl border-2 border-terracotta/50 bg-surface text-sm font-bold text-terracotta-ink hover:bg-terracotta-tint"
								>
									{tr('archive')}
								</button>
							{/if}
						</div>
					{/if}
				</div>
			{/each}
		</div>

		{#if data.totalPages > 1}
			<div class="flex items-center justify-between border-t border-border-warm pt-4 text-sm">
				<span class="font-medium text-ink-muted tabular-nums">
					{tr('pageOf')} {data.page} {tr('ofWord')} {data.totalPages}
				</span>
				<div class="flex gap-2">
					{#if data.page > 1}
						<a
							href={buildUrl({ page: data.page - 1 })}
							class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 font-semibold text-navy hover:bg-cream-dark"
						>
							{tr('previous')}
						</a>
					{:else}
						<span
							class="inline-flex min-h-[48px] cursor-not-allowed items-center rounded-xl border border-border-warm bg-cream-dark/70 px-4 py-2 text-ink-muted/70"
						>
							{tr('previous')}
						</span>
					{/if}

					{#if data.page < data.totalPages}
						<a
							href={buildUrl({ page: data.page + 1 })}
							class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 font-semibold text-navy hover:bg-cream-dark"
						>
							{tr('next')}
						</a>
					{:else}
						<span
							class="inline-flex min-h-[48px] cursor-not-allowed items-center rounded-xl border border-border-warm bg-cream-dark/70 px-4 py-2 text-ink-muted/70"
						>
							{tr('next')}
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
	title={tr('archiveDialogTitle')}
	description={archiveTarget ? `"${archiveTarget.name}" — ${tr('archiveDialogDesc')}` : ''}
	confirmLabel={tr('archive')}
	pending={archiving}
	onConfirm={confirmArchive}
/>
