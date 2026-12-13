<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import { formatCategoryName, formatReason, formatUnit } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { CategoryItem } from '#lib/server/products';
	import type {
		CurrentStockRow,
		LowStockReportRow,
		MovementReportRow,
		ReportFilters,
		ReportTab,
		TopMovingItem,
		VarianceReport,
		WastageReport
	} from '#lib/server/reports';

	interface PageData {
		filters: ReportFilters;
		categories: CategoryItem[];
		isAdmin: boolean;
		currentStock: { rows: CurrentStockRow[]; totalStockValue: number | null } | null;
		lowStockRows: LowStockReportRow[];
		movementsReport: { rows: MovementReportRow[]; totalIn: number; totalOut: number } | null;
		topMoving: TopMovingItem[];
		wastageReport: WastageReport | null;
		varianceReport: VarianceReport | null;
	}

	let { data }: { data: PageData } = $props();

	let fromDate = $state('');
	let toDate = $state('');
	let typeFilter = $state<'' | 'in' | 'out'>('');
	let categoryFilter = $state('');

	$effect(() => {
		fromDate = data.filters.from;
		toDate = data.filters.to;
		typeFilter = data.filters.type;
		categoryFilter = data.filters.category;
	});

	const isLoading = $derived(Boolean(navigating.to?.url.pathname === '/reports'));

	function buildReportUrl(overrides: Partial<ReportFilters> = {}): string {
		const params = new URLSearchParams();
		const tab = overrides.tab ?? data.filters.tab;
		const from = overrides.from ?? fromDate;
		const to = overrides.to ?? toDate;
		const type = overrides.type ?? typeFilter;
		const category = overrides.category ?? categoryFilter;

		params.set('tab', tab);
		if (tab === 'movements' || tab === 'wastage' || tab === 'variance') {
			if (from) params.set('from', from);
			if (to) params.set('to', to);
			if (tab === 'movements' && type) params.set('type', type);
			if (category) params.set('category', category);
		} else if (tab === 'current-stock' && category) {
			params.set('category', category);
		}

		return `/reports?${params.toString()}`;
	}

	function buildExportUrl(reportName: ReportTab | 'top-moving'): string {
		const params = new URLSearchParams();
		params.set('report', reportName);
		if (
			reportName === 'movements' ||
			reportName === 'top-moving' ||
			reportName === 'wastage' ||
			reportName === 'variance'
		) {
			params.set('from', fromDate);
			params.set('to', toDate);
			if (reportName === 'movements' && typeFilter) params.set('type', typeFilter);
			if (categoryFilter) params.set('category', categoryFilter);
		} else if (reportName === 'current-stock' && categoryFilter) {
			params.set('category', categoryFilter);
		}
		return `/reports/export?${params.toString()}`;
	}

	function applyFilters(e?: SubmitEvent) {
		e?.preventDefault();
		goto(buildReportUrl(), { keepFocus: true });
	}

	function presetDates(preset: 'today' | '7d' | '30d' | 'month' | '6m'): { from: string; to: string } {
		const now = new Date();
		const y = now.getUTCFullYear();
		const m = now.getUTCMonth();
		const d = now.getUTCDate();
		const toStr = new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

		let fromObj: Date;
		if (preset === 'today') {
			fromObj = new Date(Date.UTC(y, m, d));
		} else if (preset === '7d') {
			fromObj = new Date(Date.UTC(y, m, d - 6));
		} else if (preset === 'month') {
			fromObj = new Date(Date.UTC(y, m, 1));
		} else if (preset === '6m') {
			fromObj = new Date(Date.UTC(y, m, d - 179));
		} else {
			fromObj = new Date(Date.UTC(y, m, d - 29));
		}

		return { from: fromObj.toISOString().slice(0, 10), to: toStr };
	}

	function isPresetActive(preset: 'today' | '7d' | '30d' | 'month' | '6m'): boolean {
		const range = presetDates(preset);
		return fromDate === range.from && toDate === range.to;
	}

	function applyPreset(preset: 'today' | '7d' | '30d' | 'month' | '6m') {
		const range = presetDates(preset);
		fromDate = range.from;
		toDate = range.to;
		const targetTab =
			data.filters.tab === 'wastage'
				? 'wastage'
				: data.filters.tab === 'variance'
					? 'variance'
					: 'movements';
		goto(buildReportUrl({ tab: targetTab, from: range.from, to: range.to }), { keepFocus: true });
	}

	function formatShortDay(isoDate: string): string {
		return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			timeZone: 'UTC'
		});
	}

	function formatMoney(val: number): string {
		return Number(val).toLocaleString('en-IN', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	}

	function formatMonthLabel(yyyyMm: string): string {
		const [year, month] = yyyyMm.split('-').map(Number);
		if (!year || !month) return yyyyMm;
		return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(undefined, {
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		});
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

	const printHeading = $derived(
		data.filters.tab === 'low-stock'
			? tr('tabLowStock')
			: data.filters.tab === 'movements'
				? tr('tabMovements')
				: data.filters.tab === 'wastage'
					? tr('tabWastage')
					: data.filters.tab === 'variance'
						? tr('tabVariance')
						: tr('tabCurrentStock')
	);
</script>

<div class="space-y-5">
	<div class="hidden border-b border-border-warm pb-3 print:block">
		<h1 class="text-xl font-bold text-black">{tr('appName')} — {printHeading}</h1>
		<p class="text-xs text-neutral-700">
			{new Date().toLocaleDateString()}
			{#if data.filters.tab === 'movements' || data.filters.tab === 'wastage' || data.filters.tab === 'variance'}
				· {data.filters.from} → {data.filters.to}
			{/if}
		</p>
	</div>

	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('reportsTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('reportsSub')}</p>
		</div>

		<div class="flex flex-wrap gap-2">
			<a
				href={buildExportUrl(data.filters.tab)}
				class="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
			>
				{tr('exportCsv')}
			</a>
			<button
				type="button"
				onclick={() => window.print()}
				class="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover"
			>
				{tr('printPdf')}
			</button>
		</div>
	</div>

	<div class="flex flex-wrap gap-2 print:hidden">
		<a
			href={buildReportUrl({ tab: 'current-stock' })}
			aria-current={data.filters.tab === 'current-stock' ? 'page' : undefined}
			class="inline-flex min-h-[48px] items-center rounded-xl px-4 py-2 text-sm font-bold transition-colors {data
				.filters.tab === 'current-stock'
				? 'bg-navy text-surface'
				: 'border-2 border-border-input bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink'}"
		>
			{tr('tabCurrentStock')}
		</a>
		<a
			href={buildReportUrl({ tab: 'low-stock' })}
			aria-current={data.filters.tab === 'low-stock' ? 'page' : undefined}
			class="inline-flex min-h-[48px] items-center rounded-xl px-4 py-2 text-sm font-bold transition-colors {data
				.filters.tab === 'low-stock'
				? 'bg-navy text-surface'
				: 'border-2 border-border-input bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink'}"
		>
			{tr('tabLowStock')}
		</a>
		<a
			href={buildReportUrl({ tab: 'movements' })}
			aria-current={data.filters.tab === 'movements' ? 'page' : undefined}
			class="inline-flex min-h-[48px] items-center rounded-xl px-4 py-2 text-sm font-bold transition-colors {data
				.filters.tab === 'movements'
				? 'bg-navy text-surface'
				: 'border-2 border-border-input bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink'}"
		>
			{tr('tabMovements')}
		</a>
		<a
			href={buildReportUrl({ tab: 'wastage', from: '', to: '' })}
			aria-current={data.filters.tab === 'wastage' ? 'page' : undefined}
			class="inline-flex min-h-[48px] items-center rounded-xl px-4 py-2 text-sm font-bold transition-colors {data
				.filters.tab === 'wastage'
				? 'bg-terracotta text-surface'
				: 'border-2 border-border-input bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink'}"
		>
			{tr('tabWastage')}
		</a>
		<a
			href={buildReportUrl({ tab: 'variance', from: '', to: '' })}
			aria-current={data.filters.tab === 'variance' ? 'page' : undefined}
			class="inline-flex min-h-[48px] items-center rounded-xl px-4 py-2 text-sm font-bold transition-colors {data
				.filters.tab === 'variance'
				? 'bg-navy text-surface'
				: 'border-2 border-border-input bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink'}"
		>
			{tr('tabVariance')}
		</a>
	</div>

	{#if data.filters.tab === 'current-stock'}
		<form
			onsubmit={applyFilters}
			class="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3.5 shadow-xs sm:flex-row sm:items-end print:hidden"
		>
			<div class="w-full sm:w-72">
				<label for="stock-cat" class="mb-1 block text-xs font-semibold text-ink-muted">
					{tr('colCategory')}
				</label>
				<select
					id="stock-cat"
					bind:value={categoryFilter}
					onchange={() => applyFilters()}
					class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm font-medium text-ink focus:border-navy focus:outline-none"
				>
					<option value="">{tr('allCategories')}</option>
					{#each data.categories as cat (cat.id)}
						<option value={cat.id}>{formatCategoryName(cat.name, localeState.current)}</option>
					{/each}
				</select>
			</div>
		</form>
	{:else if data.filters.tab === 'movements' || data.filters.tab === 'wastage' || data.filters.tab === 'variance'}
		<form
			onsubmit={applyFilters}
			class="space-y-3 rounded-xl border border-border-warm bg-surface p-4 shadow-xs print:hidden"
		>
			<div class="flex flex-wrap items-center gap-2">
				<span class="text-xs font-bold text-ink-muted">{tr('presetsLabel')}</span>
				{#each [['today', tr('presetToday')], ['7d', tr('preset7d')], ['30d', tr('preset30d')], ['month', tr('presetMonth')], ['6m', tr('preset6m')]] as [key, label] (key)}
					<button
						type="button"
						onclick={() => applyPreset(key as 'today' | '7d' | '30d' | 'month' | '6m')}
						class="min-h-[48px] rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-colors {isPresetActive(
							key as 'today' | '7d' | '30d' | 'month' | '6m'
						)
							? 'border-mustard bg-mustard text-ink'
							: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
					>
						{label}
					</button>
				{/each}
			</div>

			<div class="grid gap-3 sm:grid-cols-12 sm:items-end">
				<div class="sm:col-span-3">
					<label for="rep-from" class="mb-1 block text-xs font-semibold text-ink-muted">{tr('fromDate')}</label>
					<input
						id="rep-from"
						type="date"
						bind:value={fromDate}
						class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
					/>
				</div>
				<div class="sm:col-span-3">
					<label for="rep-to" class="mb-1 block text-xs font-semibold text-ink-muted">{tr('toDate')}</label>
					<input
						id="rep-to"
						type="date"
						bind:value={toDate}
						class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
					/>
				</div>
				{#if data.filters.tab === 'movements'}
					<div class="sm:col-span-2">
						<label for="rep-type" class="mb-1 block text-xs font-semibold text-ink-muted">{tr('colType')}</label>
						<select
							id="rep-type"
							bind:value={typeFilter}
							class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
						>
							<option value="">{tr('allTypes')}</option>
							<option value="in">{tr('typeIn')}</option>
							<option value="out">{tr('typeOut')}</option>
						</select>
					</div>
				{/if}
				<div class={data.filters.tab === 'movements' ? 'sm:col-span-2' : 'sm:col-span-4'}>
					<label for="rep-cat" class="mb-1 block text-xs font-semibold text-ink-muted">
						{tr('colCategory')}
					</label>
					<select
						id="rep-cat"
						bind:value={categoryFilter}
						class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
					>
						<option value="">{tr('allCategories')}</option>
						{#each data.categories as cat (cat.id)}
							<option value={cat.id}>{formatCategoryName(cat.name, localeState.current)}</option>
						{/each}
					</select>
				</div>
				<div class="sm:col-span-2">
					<button
						type="submit"
						class="min-h-[48px] w-full rounded-xl bg-navy px-4 py-2 text-sm font-bold text-surface hover:bg-navy-hover"
					>
						{tr('applyBtn')}
					</button>
				</div>
			</div>
		</form>
	{/if}

	{#if isLoading}
		<div class="space-y-3">
			{#each [1, 2, 3] as idx (idx)}
				<div class="h-16 animate-pulse rounded-xl border border-border-warm bg-surface"></div>
			{/each}
		</div>
	{:else if data.filters.tab === 'current-stock' && data.currentStock}
		{#if data.currentStock.rows.length === 0}
			<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
				<p class="font-bold text-ink">{tr('noReportItemsTitle')}</p>
				<p class="mt-1 text-sm text-ink-muted">{tr('noReportItemsSub')}</p>
			</div>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-border-warm bg-surface shadow-xs print:border-neutral-300 print:shadow-none">
				<table class="min-w-full divide-y divide-border-warm text-left text-sm">
					<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
						<tr>
							<th class="px-4 py-3.5">{tr('colItem')}</th>
							<th class="px-4 py-3.5">{tr('colCategory')}</th>
							<th class="px-4 py-3.5 text-right">{tr('colStock')}</th>
							<th class="px-4 py-3.5">{tr('colUnit')}</th>
							{#if data.isAdmin}
								<th class="px-4 py-3.5 text-right">{tr('colPriceUnit')}</th>
								<th class="px-4 py-3.5 text-right">{tr('colStockValue')}</th>
							{/if}
						</tr>
					</thead>
					<tbody class="divide-y divide-border-warm/70">
						{#each data.currentStock.rows as row (row.id)}
							<tr class="hover:bg-cream/40">
								<td class="px-4 py-3 font-semibold text-ink">{row.name}</td>
								<td class="px-4 py-3 text-ink-muted">
									<span class="inline-flex items-center gap-1.5">
										<CategoryIcon category={row.category_name} class="h-4 w-4 text-navy" />
										<span>{formatCategoryName(row.category_name, localeState.current)}</span>
									</span>
								</td>
								<td class="px-4 py-3 text-right font-semibold text-ink tabular-nums">
									{row.current_stock}
								</td>
								<td class="px-4 py-3 text-ink-muted">{formatUnit(row.unit, localeState.current)}</td>
								{#if data.isAdmin}
									<td class="px-4 py-3 text-right text-ink-muted tabular-nums">
										₹{formatMoney(row.cost_price ?? 0)}
									</td>
									<td class="px-4 py-3 text-right font-semibold text-ink tabular-nums">
										₹{formatMoney(row.stock_value ?? 0)}
									</td>
								{/if}
							</tr>
						{/each}
					</tbody>
					<tfoot class="border-t-2 border-border-warm bg-cream font-bold text-navy">
						<tr>
							<td class="px-4 py-3.5" colspan="2">
								{tr('totalLabel')} ({data.currentStock.rows.length} {tr('itemPlural')})
							</td>
							<td class="px-4 py-3.5 text-right" colspan="2">—</td>
							{#if data.isAdmin}
								<td class="px-4 py-3.5 text-right">—</td>
								<td class="px-4 py-3.5 text-right tabular-nums">
									₹{formatMoney(data.currentStock.totalStockValue ?? 0)}
								</td>
							{/if}
						</tr>
					</tfoot>
				</table>
			</div>
		{/if}
	{:else if data.filters.tab === 'low-stock'}
		{#if data.lowStockRows.length === 0}
			<div class="rounded-2xl border-2 border-dashed border-sage/45 bg-sage-tint/70 p-10 text-center">
				<p class="font-bold text-sage-ink">{tr('noBuyItemsTitle')}</p>
				<p class="mt-1 text-sm text-ink-muted">{tr('noBuyItemsSub')}</p>
			</div>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-border-warm bg-surface shadow-xs print:border-neutral-300 print:shadow-none">
				<table class="min-w-full divide-y divide-border-warm text-left text-sm">
					<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
						<tr>
							<th class="px-4 py-3.5">{tr('colItem')}</th>
							<th class="px-4 py-3.5">{tr('colCategory')}</th>
							<th class="px-4 py-3.5 text-right">{tr('colStock')}</th>
							<th class="px-4 py-3.5 text-right">{tr('colAlertAt')}</th>
							<th class="px-4 py-3.5 text-right">{tr('colShortBy')}</th>
							<th class="px-4 py-3.5 text-right print:hidden">{tr('navStockIn')}</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-warm/70">
						{#each data.lowStockRows as row (row.id)}
							<tr class="hover:bg-cream/40">
								<td class="px-4 py-3 font-semibold text-ink">{row.name}</td>
								<td class="px-4 py-3 text-ink-muted">
									<span class="inline-flex items-center gap-1.5">
										<CategoryIcon category={row.category_name} class="h-4 w-4 text-navy" />
										<span>{formatCategoryName(row.category_name, localeState.current)}</span>
									</span>
								</td>
								<td class="px-4 py-3 text-right font-bold tabular-nums {Number(row.current_stock) <= 0 ? 'text-terracotta' : 'text-mustard-ink'}">
									{row.current_stock} {formatUnit(row.unit, localeState.current)}
								</td>
								<td class="px-4 py-3 text-right text-ink-muted tabular-nums">
									{row.low_stock_threshold} {formatUnit(row.unit, localeState.current)}
								</td>
								<td class="px-4 py-3 text-right font-bold text-terracotta-ink tabular-nums">
									{row.deficit} {formatUnit(row.unit, localeState.current)}
								</td>
								<td class="px-4 py-2 text-right print:hidden">
									<a
										href="/stock/in?product={row.id}"
										class="inline-flex min-h-[48px] items-center rounded-xl bg-sage px-3.5 py-2 text-xs font-bold text-surface hover:bg-sage-hover"
									>
										+ {tr('navStockIn')}
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{:else if data.filters.tab === 'wastage' && data.wastageReport}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div class="rounded-xl border border-terracotta/40 bg-terracotta-tint p-4 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-terracotta-ink">{tr('summaryEntries')}</p>
				<p class="mt-1 text-2xl font-bold text-terracotta-ink tabular-nums">
					{data.wastageReport.totalEntries}
				</p>
			</div>
			{#if data.isAdmin}
				<div class="rounded-xl border border-terracotta/40 bg-terracotta-tint p-4 shadow-xs">
					<p class="text-xs font-bold uppercase tracking-wide text-terracotta-ink">{tr('wastageSummaryTitle')}</p>
					<p class="mt-1 text-2xl font-bold text-terracotta-ink tabular-nums">
						₹{formatMoney(data.wastageReport.totalValue ?? 0)}
					</p>
				</div>
			{/if}
		</div>

		{#if data.wastageReport.totalEntries === 0}
			<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
				<p class="font-bold text-ink">{tr('noWastageTitle')}</p>
				<p class="mt-1 text-sm text-ink-muted">{tr('noWastageSub')}</p>
			</div>
		{:else}
			<!-- Wastage by month -->
			<section class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs print:border-neutral-300 print:shadow-none">
				<div class="mb-3">
					<h2 class="text-base font-bold text-navy">{tr('wastageByMonthTitle')}</h2>
					<p class="text-xs font-medium text-ink-muted">{tr('wastageByMonthSub')}</p>
				</div>
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-border-warm text-left text-sm">
						<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
							<tr>
								<th class="px-4 py-3">{tr('colMonth')}</th>
								<th class="px-4 py-3 text-right">{tr('colEntries')}</th>
								<th class="px-4 py-3">{tr('colQtyWasted')}</th>
								{#if data.isAdmin}
									<th class="px-4 py-3 text-right">{tr('colValueWasted')}</th>
								{/if}
							</tr>
						</thead>
						<tbody class="divide-y divide-border-warm/70">
							{#each data.wastageReport.byMonth as m (m.month)}
								<tr class="hover:bg-cream/40">
									<td class="px-4 py-3 font-bold text-ink">{formatMonthLabel(m.month)}</td>
									<td class="px-4 py-3 text-right text-ink-muted tabular-nums">{m.movement_count}</td>
									<td class="px-4 py-3 font-medium text-ink tabular-nums">
										{m.unit_totals.map((u) => `${u.quantity} ${formatUnit(u.unit, localeState.current)}`).join(' · ')}
									</td>
									{#if data.isAdmin}
										<td class="px-4 py-3 text-right font-bold text-terracotta-ink tabular-nums">
											₹{formatMoney(m.total_value ?? 0)}
										</td>
									{/if}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>

			<!-- Wastage by item -->
			<section class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs print:border-neutral-300 print:shadow-none">
				<div class="mb-3">
					<h2 class="text-base font-bold text-navy">{tr('wastageByItemTitle')}</h2>
					<p class="text-xs font-medium text-ink-muted">{tr('wastageByItemSub')}</p>
				</div>
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-border-warm text-left text-sm">
						<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
							<tr>
								<th class="px-4 py-3">{tr('colItem')}</th>
								<th class="px-4 py-3">{tr('colCategory')}</th>
								<th class="px-4 py-3 text-right">{tr('colEntries')}</th>
								<th class="px-4 py-3 text-right">{tr('colQtyWasted')}</th>
								{#if data.isAdmin}
									<th class="px-4 py-3 text-right">{tr('colPriceUnit')}</th>
									<th class="px-4 py-3 text-right">{tr('colValueWasted')}</th>
								{/if}
							</tr>
						</thead>
						<tbody class="divide-y divide-border-warm/70">
							{#each data.wastageReport.byItem as item (item.product_id)}
								<tr class="hover:bg-cream/40">
									<td class="px-4 py-3 font-semibold text-ink">{item.name}</td>
									<td class="px-4 py-3 text-ink-muted">
										<span class="inline-flex items-center gap-1.5">
											<CategoryIcon category={item.category_name} class="h-4 w-4 text-navy" />
											<span>{formatCategoryName(item.category_name, localeState.current)}</span>
										</span>
									</td>
									<td class="px-4 py-3 text-right text-ink-muted tabular-nums">{item.movement_count}</td>
									<td class="px-4 py-3 text-right font-bold text-terracotta-ink tabular-nums">
										{item.total_quantity} {formatUnit(item.unit, localeState.current)}
									</td>
									{#if data.isAdmin}
										<td class="px-4 py-3 text-right text-ink-muted tabular-nums">
											₹{formatMoney(item.cost_price ?? 0)}
										</td>
										<td class="px-4 py-3 text-right font-bold text-terracotta-ink tabular-nums">
											₹{formatMoney(item.total_value ?? 0)}
										</td>
									{/if}
								</tr>
							{/each}
						</tbody>
						{#if data.isAdmin}
							<tfoot class="border-t-2 border-border-warm bg-cream font-bold text-navy">
								<tr>
									<td class="px-4 py-3" colspan="2">
										{tr('totalLabel')} ({data.wastageReport.byItem.length} {tr('itemPlural')})
									</td>
									<td class="px-4 py-3 text-right tabular-nums">{data.wastageReport.totalEntries}</td>
									<td class="px-4 py-3 text-right">—</td>
									<td class="px-4 py-3 text-right">—</td>
									<td class="px-4 py-3 text-right text-terracotta-ink tabular-nums">
										₹{formatMoney(data.wastageReport.totalValue ?? 0)}
									</td>
								</tr>
							</tfoot>
						{/if}
					</table>
				</div>
			</section>
		{/if}
	{:else if data.filters.tab === 'variance' && data.varianceReport}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="rounded-xl border border-terracotta/40 bg-terracotta-tint p-4 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-terracotta-ink">
					{tr('varianceMissingEntries')}
				</p>
				<p class="mt-1 text-2xl font-bold text-terracotta-ink tabular-nums">
					{data.varianceReport.missingEntries}
				</p>
			</div>
			<div class="rounded-xl border border-sage/40 bg-sage-tint p-4 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-sage-ink">
					{tr('varianceExtraEntries')}
				</p>
				<p class="mt-1 text-2xl font-bold text-sage-ink tabular-nums">
					{data.varianceReport.extraEntries}
				</p>
			</div>
			{#if data.isAdmin}
				<div
					class="rounded-xl border p-4 shadow-xs {(data.varianceReport.netValue ?? 0) < 0
						? 'border-terracotta/40 bg-terracotta-tint'
						: 'border-steel/40 bg-steel-tint'}"
				>
					<p class="text-xs font-bold uppercase tracking-wide text-ink-muted">
						{tr('varianceNetLossTitle')}
					</p>
					<p
						class="mt-1 text-2xl font-bold tabular-nums {(data.varianceReport.netValue ?? 0) < 0
							? 'text-terracotta-ink'
							: 'text-navy'}"
					>
						{(data.varianceReport.netValue ?? 0) > 0 ? '+' : ''}₹{formatMoney(data.varianceReport.netValue ?? 0)}
					</p>
				</div>
			{/if}
		</div>

		{#if data.varianceReport.totalEntries === 0}
			<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
				<p class="font-bold text-ink">{tr('noVarianceTitle')}</p>
				<p class="mt-1 text-sm text-ink-muted">{tr('noVarianceSub')}</p>
			</div>
		{:else}
			<!-- Variance by day -->
			<section class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs print:border-neutral-300 print:shadow-none">
				<div class="mb-3">
					<h2 class="text-base font-bold text-navy">{tr('varianceByDayTitle')}</h2>
					<p class="text-xs font-medium text-ink-muted">{tr('varianceByDaySub')}</p>
				</div>
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-border-warm text-left text-sm">
						<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
							<tr>
								<th class="px-4 py-3">{tr('colVarianceDay')}</th>
								<th class="px-4 py-3 text-right">{tr('colChecks')}</th>
								<th class="px-4 py-3">{tr('closingMissing')}</th>
								<th class="px-4 py-3">{tr('closingExtra')}</th>
								{#if data.isAdmin}
									<th class="px-4 py-3 text-right">{tr('varianceNetLossTitle')}</th>
								{/if}
							</tr>
						</thead>
						<tbody class="divide-y divide-border-warm/70">
							{#each data.varianceReport.byDay as day (day.day)}
								<tr class="hover:bg-cream/40">
									<td class="px-4 py-3 font-bold text-ink">{formatShortDay(day.day)}</td>
									<td class="px-4 py-3 text-right text-ink-muted tabular-nums">{day.entry_count}</td>
									<td class="px-4 py-3 font-semibold text-terracotta-ink tabular-nums">
										{day.missing_units.length > 0
											? day.missing_units.map((u) => `-${u.quantity} ${formatUnit(u.unit, localeState.current)}`).join(' · ')
											: '—'}
									</td>
									<td class="px-4 py-3 font-semibold text-sage-ink tabular-nums">
										{day.extra_units.length > 0
											? day.extra_units.map((u) => `+${u.quantity} ${formatUnit(u.unit, localeState.current)}`).join(' · ')
											: '—'}
									</td>
									{#if data.isAdmin}
										<td
											class="px-4 py-3 text-right font-bold tabular-nums {(day.net_value ?? 0) < 0
												? 'text-terracotta-ink'
												: (day.net_value ?? 0) > 0
													? 'text-sage-ink'
													: 'text-ink-muted'}"
										>
											{(day.net_value ?? 0) > 0 ? '+' : ''}₹{formatMoney(day.net_value ?? 0)}
										</td>
									{/if}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>

			<!-- Variance by item -->
			<section class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs print:border-neutral-300 print:shadow-none">
				<div class="mb-3">
					<h2 class="text-base font-bold text-navy">{tr('varianceByItemTitle')}</h2>
					<p class="text-xs font-medium text-ink-muted">{tr('varianceByItemSub')}</p>
				</div>
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-border-warm text-left text-sm">
						<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
							<tr>
								<th class="px-4 py-3">{tr('colItem')}</th>
								<th class="px-4 py-3">{tr('colCategory')}</th>
								<th class="px-4 py-3 text-right">{tr('closingMissing')}</th>
								<th class="px-4 py-3 text-right">{tr('closingExtra')}</th>
								<th class="px-4 py-3 text-right">{tr('colNetVariance')}</th>
								{#if data.isAdmin}
									<th class="px-4 py-3 text-right">{tr('varianceNetLossTitle')}</th>
								{/if}
								<th class="px-4 py-3">{tr('colStatus')}</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-border-warm/70">
							{#each data.varianceReport.byItem as item (item.product_id)}
								<tr class="hover:bg-cream/40">
									<td class="px-4 py-3 font-semibold text-ink">{item.name}</td>
									<td class="px-4 py-3 text-ink-muted">
										<span class="inline-flex items-center gap-1.5">
											<CategoryIcon category={item.category_name} class="h-4 w-4 text-navy" />
											<span>{formatCategoryName(item.category_name, localeState.current)}</span>
										</span>
									</td>
									<td class="px-4 py-3 text-right font-semibold text-terracotta-ink tabular-nums">
										{item.missing_qty > 0 ? `-${item.missing_qty} ${formatUnit(item.unit, localeState.current)}` : '—'}
									</td>
									<td class="px-4 py-3 text-right font-semibold text-sage-ink tabular-nums">
										{item.extra_qty > 0 ? `+${item.extra_qty} ${formatUnit(item.unit, localeState.current)}` : '—'}
									</td>
									<td
										class="px-4 py-3 text-right font-bold tabular-nums {item.net_qty < 0
											? 'text-terracotta-ink'
											: item.net_qty > 0
												? 'text-sage-ink'
												: 'text-ink-muted'}"
									>
										{item.net_qty > 0 ? `+${item.net_qty}` : item.net_qty} {formatUnit(item.unit, localeState.current)}
									</td>
									{#if data.isAdmin}
										<td
											class="px-4 py-3 text-right font-bold tabular-nums {(item.net_value ?? 0) < 0
												? 'text-terracotta-ink'
												: (item.net_value ?? 0) > 0
													? 'text-sage-ink'
													: 'text-ink-muted'}"
										>
											{(item.net_value ?? 0) > 0 ? '+' : ''}₹{formatMoney(item.net_value ?? 0)}
										</td>
									{/if}
									<td class="px-4 py-3">
										<span
											class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold {item.net_qty < 0
												? 'bg-terracotta-tint text-terracotta-ink'
												: item.net_qty > 0
													? 'bg-steel-tint text-steel-ink'
													: 'bg-cream-dark text-ink-muted'}"
										>
											{item.net_qty < 0
												? tr('varianceShortage')
												: item.net_qty > 0
													? tr('varianceSurplus')
													: tr('varianceBalanced')}
										</span>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{/if}
	{:else if data.filters.tab === 'movements' && data.movementsReport}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="rounded-xl border border-steel/40 bg-steel-tint p-4 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-steel-ink">{tr('summaryEntries')}</p>
				<p class="mt-1 text-2xl font-bold text-navy tabular-nums">{data.movementsReport.rows.length}</p>
			</div>
			<div class="rounded-xl border border-sage/40 bg-sage-tint p-4 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-sage-ink">{tr('summaryTotalIn')}</p>
				<p class="mt-1 text-2xl font-bold text-sage-ink tabular-nums">+{data.movementsReport.totalIn}</p>
			</div>
			<div class="rounded-xl border border-terracotta/40 bg-terracotta-tint p-4 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-terracotta-ink">{tr('summaryTotalOut')}</p>
				<p class="mt-1 text-2xl font-bold text-terracotta-ink tabular-nums">-{data.movementsReport.totalOut}</p>
			</div>
		</div>

		<section class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs print:border-neutral-300 print:shadow-none">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<div>
					<h2 class="text-base font-bold text-navy">{tr('top10Title')}</h2>
					<p class="text-xs font-medium text-ink-muted">
						{tr('top10Sub')} ({data.filters.from} → {data.filters.to})
					</p>
				</div>
				<a
					href={buildExportUrl('top-moving')}
					class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-xs font-bold text-navy hover:bg-cream-dark print:hidden"
				>
					{tr('exportTop10Csv')}
				</a>
			</div>

			{#if data.topMoving.length === 0}
				<p class="py-5 text-center text-sm font-medium text-ink-muted">{tr('noOutInRange')}</p>
			{:else}
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-border-warm text-left text-sm">
						<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
							<tr>
								<th class="px-3 py-2.5">#</th>
								<th class="px-3 py-2.5">{tr('colItem')}</th>
								<th class="px-3 py-2.5">{tr('colCategory')}</th>
								<th class="px-3 py-2.5 text-right">{tr('colTotalUsed')}</th>
								<th class="px-3 py-2.5 text-right">{tr('colStock')}</th>
								<th class="px-3 py-2.5 text-right">{tr('colEntries')}</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-border-warm/70">
							{#each data.topMoving as item, i (item.product_id)}
								<tr class="hover:bg-cream/40">
									<td class="px-3 py-2.5 font-bold text-ink-muted tabular-nums">{i + 1}</td>
									<td class="px-3 py-2.5 font-semibold text-ink">{item.name}</td>
									<td class="px-3 py-2.5 text-ink-muted">
										<span class="inline-flex items-center gap-1.5">
											<CategoryIcon category={item.category_name} class="h-4 w-4 text-navy" />
											<span>{formatCategoryName(item.category_name, localeState.current)}</span>
										</span>
									</td>
									<td class="px-3 py-2.5 text-right font-bold text-terracotta-ink tabular-nums">
										{item.total_out} {formatUnit(item.unit, localeState.current)}
									</td>
									<td class="px-3 py-2.5 text-right font-medium text-ink tabular-nums">
										{item.current_stock} {formatUnit(item.unit, localeState.current)}
									</td>
									<td class="px-3 py-2.5 text-right text-ink-muted tabular-nums">{item.movement_count}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>

		{#if data.movementsReport.rows.length === 0}
			<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
				<p class="font-bold text-ink">{tr('noEntriesRangeTitle')}</p>
				<p class="mt-1 text-sm text-ink-muted">{tr('noEntriesRangeSub')}</p>
			</div>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-border-warm bg-surface shadow-xs print:border-neutral-300 print:shadow-none">
				<table class="min-w-full divide-y divide-border-warm text-left text-sm">
					<thead class="bg-cream text-xs font-bold uppercase tracking-wide text-ink-muted">
						<tr>
							<th class="px-4 py-3.5">{tr('colDate')}</th>
							<th class="px-4 py-3.5">{tr('colItem')}</th>
							<th class="px-4 py-3.5">{tr('colCategory')}</th>
							<th class="px-4 py-3.5">{tr('colType')}</th>
							<th class="px-4 py-3.5 text-right">{tr('colQty')}</th>
							<th class="px-4 py-3.5">{tr('colReason')}</th>
							<th class="px-4 py-3.5">{tr('colSupplierNote')}</th>
							<th class="px-4 py-3.5">{tr('colBy')}</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border-warm/70">
						{#each data.movementsReport.rows as m (m.id)}
							<tr class="hover:bg-cream/40">
								<td class="px-4 py-2.5 whitespace-nowrap text-xs font-medium text-ink-muted tabular-nums">
									{formatDateTime(m.created_at)}
								</td>
								<td class="px-4 py-2.5 font-semibold text-ink">{m.product_name}</td>
								<td class="px-4 py-2.5 text-ink-muted">
									<span class="inline-flex items-center gap-1.5">
										<CategoryIcon category={m.category_name} class="h-4 w-4 text-navy" />
										<span>{formatCategoryName(m.category_name, localeState.current)}</span>
									</span>
								</td>
								<td class="px-4 py-2.5 uppercase text-xs font-bold {m.type === 'in' ? 'text-sage-ink' : 'text-terracotta-ink'}">
									{m.type === 'in' ? tr('typeIn') : tr('typeOut')}
								</td>
								<td class="px-4 py-2.5 text-right font-bold whitespace-nowrap tabular-nums">
									{m.type === 'in' ? '+' : '-'}{m.quantity} {formatUnit(m.unit, localeState.current)}
								</td>
								<td class="px-4 py-2.5 font-medium text-ink">
									<span>{formatReason(m.reason, localeState.current)}</span>
									{#if m.use_before}
										<div class="text-xs text-ink-muted">
											{tr('batchUseBefore')}: {m.use_before}
										</div>
									{/if}
								</td>
								<td class="px-4 py-2.5 text-xs text-ink-muted">
									{m.supplier ? `${m.supplier}${m.note ? ` · ${m.note}` : ''}` : (m.note ?? '—')}
								</td>
								<td class="px-4 py-2.5 text-xs font-semibold text-ink">{m.actor}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/if}
</div>
