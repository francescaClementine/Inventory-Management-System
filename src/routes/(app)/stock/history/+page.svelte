<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import { formatReason, formatUnit } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { StockMovementRow } from '#lib/server/stock';

	interface PageData {
		movements: StockMovementRow[];
		products: Array<{ id: string; name: string; is_archived: boolean }>;
		totalCount: number;
		page: number;
		totalPages: number;
		filters: {
			product: string;
			type: string;
			from: string;
			to: string;
		};
	}

	let { data }: { data: PageData } = $props();

	let productFilter = $state('');
	let typeFilter = $state('');
	let fromDate = $state('');
	let toDate = $state('');

	$effect(() => {
		productFilter = data.filters.product;
		typeFilter = data.filters.type;
		fromDate = data.filters.from;
		toDate = data.filters.to;
	});

	const isLoading = $derived(Boolean(navigating.to?.url.pathname === '/stock/history'));
	const hasActiveFilters = $derived(
		Boolean(data.filters.product || data.filters.type || data.filters.from || data.filters.to)
	);

	function buildUrl(pageNum = 1): string {
		const params = new URLSearchParams();
		if (productFilter) params.set('product', productFilter);
		if (typeFilter) params.set('type', typeFilter);
		if (fromDate) params.set('from', fromDate);
		if (toDate) params.set('to', toDate);
		if (pageNum > 1) params.set('page', String(pageNum));
		const qs = params.toString();
		return qs ? `/stock/history?${qs}` : '/stock/history';
	}

	function applyFilters(e?: SubmitEvent) {
		e?.preventDefault();
		goto(buildUrl(1), { keepFocus: true });
	}

	function formatDateTime(iso: string): string {
		return new Date(iso).toLocaleString(undefined, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function actorLabel(m: StockMovementRow): string {
		const a = m.actor;
		if (!a) return m.created_by.slice(0, 8);
		if (a.full_name) return a.full_name;
		if (a.name) return a.name;
		if (a.email) return a.email;
		if (a.role === 'admin') return tr('owner');
		if (a.role === 'staff') return tr('staff');
		return m.created_by.slice(0, 8);
	}
</script>

<div class="space-y-5">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('historyTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted tabular-nums">
				{data.totalCount} {data.totalCount === 1 ? tr('entrySingular') : tr('entryPlural')} {tr('entriesRecorded')}
			</p>
		</div>
		<div class="flex gap-2.5">
			<a
				href="/stock/in"
				class="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-sage px-4 py-2.5 text-sm font-bold text-surface hover:bg-sage-hover sm:flex-none"
			>
				+ {tr('navStockIn')}
			</a>
			<a
				href="/stock/out"
				class="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-terracotta px-4 py-2.5 text-sm font-bold text-surface hover:bg-terracotta-hover sm:flex-none"
			>
				- {tr('navStockOut')}
			</a>
		</div>
	</div>

	<form
		onsubmit={applyFilters}
		class="grid gap-3 rounded-xl border border-border-warm bg-surface p-3.5 shadow-xs sm:grid-cols-12 sm:items-end"
	>
		<div class="sm:col-span-4">
			<label for="filter-product" class="mb-1 block text-xs font-semibold text-ink-muted">
				{tr('colItem')}
			</label>
			<select
				id="filter-product"
				bind:value={productFilter}
				onchange={() => applyFilters()}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm font-medium text-ink focus:border-navy focus:outline-none"
			>
				<option value="">{tr('allItems')}</option>
				{#each data.products as p (p.id)}
					<option value={p.id}>
						{p.name}{p.is_archived ? ` [${tr('archivedBadge')}]` : ''}
					</option>
				{/each}
			</select>
		</div>

		<div class="sm:col-span-2">
			<label for="filter-type" class="mb-1 block text-xs font-semibold text-ink-muted">
				{tr('colType')}
			</label>
			<select
				id="filter-type"
				bind:value={typeFilter}
				onchange={() => applyFilters()}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm font-medium text-ink focus:border-navy focus:outline-none"
			>
				<option value="">{tr('allTypes')}</option>
				<option value="in">{tr('typeIn')}</option>
				<option value="out">{tr('typeOut')}</option>
			</select>
		</div>

		<div class="sm:col-span-2">
			<label for="filter-from" class="mb-1 block text-xs font-semibold text-ink-muted">
				{tr('fromDate')}
			</label>
			<input
				id="filter-from"
				type="date"
				bind:value={fromDate}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			/>
		</div>

		<div class="sm:col-span-2">
			<label for="filter-to" class="mb-1 block text-xs font-semibold text-ink-muted">
				{tr('toDate')}
			</label>
			<input
				id="filter-to"
				type="date"
				bind:value={toDate}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			/>
		</div>

		<div class="flex gap-2 sm:col-span-2">
			<button
				type="submit"
				class="min-h-[48px] flex-1 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover"
			>
				{tr('filterBtn')}
			</button>
			{#if hasActiveFilters}
				<a
					href="/stock/history"
					class="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-border-input bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-cream-dark"
				>
					{tr('reset')}
				</a>
			{/if}
		</div>
	</form>

	{#if isLoading}
		<div class="space-y-3">
			{#each [1, 2, 3] as idx (idx)}
				<div class="h-20 animate-pulse rounded-xl border border-border-warm bg-surface"></div>
			{/each}
		</div>
	{:else if data.movements.length === 0}
		<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-bold text-ink">
				{hasActiveFilters ? tr('noHistoryFilteredTitle') : tr('noHistoryYetTitle')}
			</p>
			<p class="mt-1 text-sm text-ink-muted">
				{hasActiveFilters ? tr('noHistoryFilteredSub') : tr('noHistoryYetSub')}
			</p>
			{#if hasActiveFilters}
				<a
					href="/stock/history"
					class="mt-4 inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-5 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
				>
					{tr('clearFilters')}
				</a>
			{/if}
		</div>
	{:else}
		<div class="hidden overflow-x-auto rounded-xl border border-border-warm bg-surface shadow-xs md:block">
			<table class="min-w-full divide-y divide-border-warm text-left text-sm">
				<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
					<tr>
						<th class="px-4 py-3.5">{tr('colDate')}</th>
						<th class="px-4 py-3.5">{tr('colItem')}</th>
						<th class="px-4 py-3.5">{tr('colType')}</th>
						<th class="px-4 py-3.5 text-right">{tr('colQty')}</th>
						<th class="px-4 py-3.5">{tr('colReason')}</th>
						<th class="px-4 py-3.5">{tr('colSupplierNote')}</th>
						<th class="px-4 py-3.5">{tr('colBy')}</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-border-warm/70">
					{#each data.movements as m (m.id)}
						<tr class="hover:bg-cream/40">
							<td class="px-4 py-3 whitespace-nowrap text-xs font-medium text-ink-muted tabular-nums">
								{formatDateTime(m.created_at)}
							</td>
							<td class="px-4 py-3">
								<span class="inline-flex items-center gap-2 font-semibold text-ink">
									<CategoryIcon category={m.product?.category?.name} class="h-4 w-4 text-navy" />
									<span>{m.product?.name ?? '—'}</span>
								</span>
							</td>
							<td class="px-4 py-3">
								<span
									class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase {m.type ===
									'in'
										? 'bg-sage-tint text-sage-ink'
										: 'bg-terracotta-tint text-terracotta-ink'}"
								>
									{m.type === 'in' ? tr('typeIn') : tr('typeOut')}
								</span>
							</td>
							<td
								class="px-4 py-3 text-right font-bold whitespace-nowrap tabular-nums {m.type === 'in'
									? 'text-sage-ink'
									: 'text-terracotta-ink'}"
							>
								{m.type === 'in' ? '+' : '-'}{m.quantity} {m.product ? formatUnit(m.product.unit, localeState.current) : ''}
							</td>
							<td class="px-4 py-3 font-medium text-ink">
								<span>{formatReason(m.reason, localeState.current)}</span>
								{#if m.use_before}
									<div class="mt-0.5 text-xs text-ink-muted">
										{tr('batchUseBefore')}: {m.use_before}
									</div>
								{/if}
							</td>
							<td class="px-4 py-3 text-xs text-ink-muted">
								{#if m.supplier}
									<span class="font-semibold text-ink">{m.supplier}</span>
									{#if m.note}
										· {m.note}
									{/if}
								{:else}
									{m.note ?? '—'}
								{/if}
							</td>
							<td class="px-4 py-3 text-xs font-semibold text-ink">
								{actorLabel(m)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="space-y-3 md:hidden">
			{#each data.movements as m (m.id)}
				<div class="rounded-2xl border border-border-warm bg-surface p-4 shadow-xs">
					<div class="flex items-start justify-between gap-2">
						<div class="flex min-w-0 items-center gap-2">
							<CategoryIcon category={m.product?.category?.name} class="h-4 w-4 text-navy" />
							<p class="truncate font-bold text-ink">{m.product?.name ?? '—'}</p>
						</div>
						<span
							class="shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums {m.type === 'in'
								? 'bg-sage-tint text-sage-ink'
								: 'bg-terracotta-tint text-terracotta-ink'}"
						>
							{m.type === 'in' ? '+' : '-'}{m.quantity} {m.product ? formatUnit(m.product.unit, localeState.current) : ''}
						</span>
					</div>

					<div class="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
						<span class="rounded-lg bg-steel-tint px-2.5 py-1 font-semibold text-steel-ink">
							{formatReason(m.reason, localeState.current)}
						</span>
						{#if m.use_before}
							<span class="rounded-lg bg-mustard-tint px-2 py-0.5 font-semibold text-mustard-ink">
								{tr('batchUseBefore')}: {m.use_before}
							</span>
						{/if}
						<span>{tr('byWord')} <strong class="text-ink">{actorLabel(m)}</strong></span>
						<span>· {formatDateTime(m.created_at)}</span>
					</div>

					{#if m.supplier || m.note}
						<p class="mt-2 border-t border-border-warm pt-2 text-xs text-ink-muted">
							{m.supplier ? `${m.supplier}${m.note ? ` · ${m.note}` : ''}` : m.note}
						</p>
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
							href={buildUrl(data.page - 1)}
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
							href={buildUrl(data.page + 1)}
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
