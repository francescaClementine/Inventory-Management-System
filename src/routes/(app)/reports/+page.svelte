<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import type { CategoryItem } from '#lib/server/products';
	import type {
		CurrentStockRow,
		LowStockReportRow,
		MovementReportRow,
		ReportFilters,
		ReportTab,
		TopMovingItem
	} from '#lib/server/reports';

	interface PageData {
		filters: ReportFilters;
		categories: CategoryItem[];
		isAdmin: boolean;
		currentStock: { rows: CurrentStockRow[]; totalStockValue: number | null } | null;
		lowStockRows: LowStockReportRow[];
		movementsReport: { rows: MovementReportRow[]; totalIn: number; totalOut: number } | null;
		topMoving: TopMovingItem[];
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
		if (tab === 'movements') {
			if (from) params.set('from', from);
			if (to) params.set('to', to);
			if (type) params.set('type', type);
			if (category) params.set('category', category);
		} else if (tab === 'current-stock' && category) {
			params.set('category', category);
		}

		return `/reports?${params.toString()}`;
	}

	function buildExportUrl(reportName: ReportTab | 'top-moving'): string {
		const params = new URLSearchParams();
		params.set('report', reportName);
		if (reportName === 'movements' || reportName === 'top-moving') {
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

	function presetDates(preset: 'today' | '7d' | '30d' | 'month'): { from: string; to: string } {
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
		} else {
			fromObj = new Date(Date.UTC(y, m, d - 29));
		}

		return { from: fromObj.toISOString().slice(0, 10), to: toStr };
	}

	function isPresetActive(preset: 'today' | '7d' | '30d' | 'month'): boolean {
		const range = presetDates(preset);
		return fromDate === range.from && toDate === range.to;
	}

	function applyPreset(preset: 'today' | '7d' | '30d' | 'month') {
		const range = presetDates(preset);
		fromDate = range.from;
		toDate = range.to;
		goto(buildReportUrl({ tab: 'movements', from: range.from, to: range.to }), { keepFocus: true });
	}

	function formatMoney(val: number): string {
		return Number(val).toLocaleString('en-IN', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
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

	const reportTitleMap: Record<ReportTab, string> = {
		'current-stock': 'Current Stock Report',
		'low-stock': 'Low-Stock Report',
		movements: 'Movement Report & Top Moving Items'
	};
</script>

<div class="space-y-5">
	<!-- Print-only header -->
	<div class="hidden border-b border-neutral-300 pb-3 print:block">
		<h1 class="text-xl font-bold text-black">{reportTitleMap[data.filters.tab]}</h1>
		<p class="text-xs text-neutral-600">
			Generated {new Date().toLocaleDateString()}
			{#if data.filters.tab === 'movements'}
				· Range: {data.filters.from} to {data.filters.to}
			{/if}
		</p>
	</div>

	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Reports</h1>
			<p class="text-sm text-neutral-500">Inventory valuations, low stock, and movement analytics.</p>
		</div>

		<div class="flex flex-wrap gap-2">
			<a
				href={buildExportUrl(data.filters.tab)}
				class="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
			>
				Export CSV
			</a>
			<button
				type="button"
				onclick={() => window.print()}
				class="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
			>
				Print / Save PDF
			</button>
		</div>
	</div>

	<!-- Report selector tabs -->
	<div class="flex flex-wrap gap-2 print:hidden">
		<a
			href={buildReportUrl({ tab: 'current-stock' })}
			aria-current={data.filters.tab === 'current-stock' ? 'page' : undefined}
			class="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors {data
				.filters.tab === 'current-stock'
				? 'bg-neutral-900 text-white'
				: 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'}"
		>
			Current Stock
		</a>
		<a
			href={buildReportUrl({ tab: 'low-stock' })}
			aria-current={data.filters.tab === 'low-stock' ? 'page' : undefined}
			class="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors {data
				.filters.tab === 'low-stock'
				? 'bg-neutral-900 text-white'
				: 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'}"
		>
			Low Stock
		</a>
		<a
			href={buildReportUrl({ tab: 'movements' })}
			aria-current={data.filters.tab === 'movements' ? 'page' : undefined}
			class="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors {data
				.filters.tab === 'movements'
				? 'bg-neutral-900 text-white'
				: 'border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'}"
		>
			Movements & Top Items
		</a>
	</div>

	<!-- Filters -->
	{#if data.filters.tab === 'current-stock'}
		<form
			onsubmit={applyFilters}
			class="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-end print:hidden"
		>
			<div class="w-full sm:w-64">
				<label for="stock-cat" class="mb-1 block text-xs font-medium text-neutral-600">
					Category
				</label>
				<select
					id="stock-cat"
					bind:value={categoryFilter}
					onchange={() => applyFilters()}
					class="min-h-[42px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
				>
					<option value="">All categories</option>
					{#each data.categories as cat (cat.id)}
						<option value={cat.id}>{cat.name}</option>
					{/each}
				</select>
			</div>
		</form>
	{:else if data.filters.tab === 'movements'}
		<form
			onsubmit={applyFilters}
			class="space-y-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-xs print:hidden"
		>
			<div class="flex flex-wrap items-center gap-2">
				<span class="text-xs font-medium text-neutral-500">Presets:</span>
				{#each [['today', 'Today'], ['7d', '7 days'], ['30d', '30 days'], ['month', 'This month']] as [key, label] (key)}
					<button
						type="button"
						onclick={() => applyPreset(key as 'today' | '7d' | '30d' | 'month')}
						class="min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors {isPresetActive(
							key as 'today' | '7d' | '30d' | 'month'
						)
							? 'border-neutral-900 bg-neutral-900 text-white'
							: 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'}"
					>
						{label}
					</button>
				{/each}
			</div>

			<div class="grid gap-3 sm:grid-cols-12 sm:items-end">
				<div class="sm:col-span-3">
					<label for="rep-from" class="mb-1 block text-xs font-medium text-neutral-600">From</label>
					<input
						id="rep-from"
						type="date"
						bind:value={fromDate}
						class="min-h-[42px] w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
					/>
				</div>
				<div class="sm:col-span-3">
					<label for="rep-to" class="mb-1 block text-xs font-medium text-neutral-600">To</label>
					<input
						id="rep-to"
						type="date"
						bind:value={toDate}
						class="min-h-[42px] w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
					/>
				</div>
				<div class="sm:col-span-2">
					<label for="rep-type" class="mb-1 block text-xs font-medium text-neutral-600">Type</label>
					<select
						id="rep-type"
						bind:value={typeFilter}
						class="min-h-[42px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
					>
						<option value="">All types</option>
						<option value="in">Stock In</option>
						<option value="out">Stock Out</option>
					</select>
				</div>
				<div class="sm:col-span-2">
					<label for="rep-cat" class="mb-1 block text-xs font-medium text-neutral-600">
						Category
					</label>
					<select
						id="rep-cat"
						bind:value={categoryFilter}
						class="min-h-[42px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
					>
						<option value="">All categories</option>
						{#each data.categories as cat (cat.id)}
							<option value={cat.id}>{cat.name}</option>
						{/each}
					</select>
				</div>
				<div class="sm:col-span-2">
					<button
						type="submit"
						class="min-h-[42px] w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
					>
						Apply
					</button>
				</div>
			</div>
		</form>
	{/if}

	{#if isLoading}
		<div class="space-y-3">
			{#each [1, 2, 3] as idx (idx)}
				<div class="h-16 animate-pulse rounded-xl border border-neutral-200 bg-white"></div>
			{/each}
		</div>
	{:else if data.filters.tab === 'current-stock' && data.currentStock}
		<!-- 1. Current Stock Report -->
		{#if data.currentStock.rows.length === 0}
			<div class="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
				<p class="font-medium text-neutral-900">No products in this report</p>
				<p class="mt-1 text-sm text-neutral-500">Active products will appear here.</p>
			</div>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-xs print:border-neutral-300 print:shadow-none">
				<table class="min-w-full divide-y divide-neutral-200 text-left text-sm">
					<thead class="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
						<tr>
							<th class="px-4 py-3">Product</th>
							<th class="px-4 py-3">SKU</th>
							<th class="px-4 py-3">Category</th>
							<th class="px-4 py-3 text-right">Stock</th>
							<th class="px-4 py-3">Unit</th>
							{#if data.isAdmin}
								<th class="px-4 py-3 text-right">Cost</th>
								<th class="px-4 py-3 text-right">Stock value</th>
							{/if}
						</tr>
					</thead>
					<tbody class="divide-y divide-neutral-100">
						{#each data.currentStock.rows as row (row.id)}
							<tr>
								<td class="px-4 py-2.5 font-medium text-neutral-900">{row.name}</td>
								<td class="px-4 py-2.5 font-mono text-xs text-neutral-600">{row.sku}</td>
								<td class="px-4 py-2.5 text-neutral-700">{row.category_name}</td>
								<td class="px-4 py-2.5 text-right font-medium text-neutral-900">
									{row.current_stock}
								</td>
								<td class="px-4 py-2.5 text-neutral-600">{row.unit}</td>
								{#if data.isAdmin}
									<td class="px-4 py-2.5 text-right text-neutral-700">
										₹{formatMoney(row.cost_price ?? 0)}
									</td>
									<td class="px-4 py-2.5 text-right font-medium text-neutral-900">
										₹{formatMoney(row.stock_value ?? 0)}
									</td>
								{/if}
							</tr>
						{/each}
					</tbody>
					<tfoot class="border-t-2 border-neutral-200 bg-neutral-50 font-semibold text-neutral-900">
						<tr>
							<td class="px-4 py-3" colspan="3">
								Total ({data.currentStock.rows.length} products)
							</td>
							<td class="px-4 py-3 text-right" colspan="2">—</td>
							{#if data.isAdmin}
								<td class="px-4 py-3 text-right">—</td>
								<td class="px-4 py-3 text-right">
									₹{formatMoney(data.currentStock.totalStockValue ?? 0)}
								</td>
							{/if}
						</tr>
					</tfoot>
				</table>
			</div>
		{/if}
	{:else if data.filters.tab === 'low-stock'}
		<!-- 2. Low-Stock Report -->
		{#if data.lowStockRows.length === 0}
			<div class="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
				<p class="font-medium text-neutral-900">No low-stock products</p>
				<p class="mt-1 text-sm text-neutral-500">Every active product is above its low-stock threshold.</p>
			</div>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-xs print:border-neutral-300 print:shadow-none">
				<table class="min-w-full divide-y divide-neutral-200 text-left text-sm">
					<thead class="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
						<tr>
							<th class="px-4 py-3">Product</th>
							<th class="px-4 py-3">SKU</th>
							<th class="px-4 py-3">Category</th>
							<th class="px-4 py-3 text-right">Current stock</th>
							<th class="px-4 py-3 text-right">Threshold</th>
							<th class="px-4 py-3 text-right">Below by</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-neutral-100">
						{#each data.lowStockRows as row (row.id)}
							<tr>
								<td class="px-4 py-2.5 font-medium text-neutral-900">{row.name}</td>
								<td class="px-4 py-2.5 font-mono text-xs text-neutral-600">{row.sku}</td>
								<td class="px-4 py-2.5 text-neutral-700">{row.category_name}</td>
								<td class="px-4 py-2.5 text-right font-semibold text-red-700">
									{row.current_stock} {row.unit}
								</td>
								<td class="px-4 py-2.5 text-right text-neutral-700">
									{row.low_stock_threshold} {row.unit}
								</td>
								<td class="px-4 py-2.5 text-right font-semibold text-red-700">
									{row.deficit} {row.unit}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{:else if data.filters.tab === 'movements' && data.movementsReport}
		<!-- 3. Movement Report + Top Moving Items -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-neutral-500">Movements</p>
				<p class="mt-1 text-2xl font-bold text-neutral-900">{data.movementsReport.rows.length}</p>
			</div>
			<div class="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-emerald-700">Total Stock In</p>
				<p class="mt-1 text-2xl font-bold text-emerald-800">+{data.movementsReport.totalIn}</p>
			</div>
			<div class="rounded-xl border border-red-200 bg-red-50/40 p-4 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-red-700">Total Stock Out</p>
				<p class="mt-1 text-2xl font-bold text-red-800">-{data.movementsReport.totalOut}</p>
			</div>
		</div>

		<!-- Top 10 Moving Items -->
		<section class="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs print:border-neutral-300 print:shadow-none">
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<div>
					<h2 class="text-base font-semibold text-neutral-900">Top 10 Moving Items</h2>
					<p class="text-xs text-neutral-500">
						Ranked by total stock-out quantity ({data.filters.from} to {data.filters.to})
					</p>
				</div>
				<a
					href={buildExportUrl('top-moving')}
					class="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 print:hidden"
				>
					Export Top 10 CSV
				</a>
			</div>

			{#if data.topMoving.length === 0}
				<p class="py-4 text-center text-sm text-neutral-500">No stock-out movements in this date range.</p>
			{:else}
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-neutral-200 text-left text-sm">
						<thead class="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
							<tr>
								<th class="px-3 py-2">#</th>
								<th class="px-3 py-2">Product</th>
								<th class="px-3 py-2">SKU</th>
								<th class="px-3 py-2">Category</th>
								<th class="px-3 py-2 text-right">Total out</th>
								<th class="px-3 py-2 text-right">Current stock</th>
								<th class="px-3 py-2 text-right">Movements</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-neutral-100">
							{#each data.topMoving as item, i (item.product_id)}
								<tr>
									<td class="px-3 py-2 font-semibold text-neutral-500">{i + 1}</td>
									<td class="px-3 py-2 font-medium text-neutral-900">{item.name}</td>
									<td class="px-3 py-2 font-mono text-xs text-neutral-600">{item.sku}</td>
									<td class="px-3 py-2 text-neutral-700">{item.category_name}</td>
									<td class="px-3 py-2 text-right font-semibold text-red-700">
										{item.total_out} {item.unit}
									</td>
									<td class="px-3 py-2 text-right text-neutral-700">
										{item.current_stock} {item.unit}
									</td>
									<td class="px-3 py-2 text-right text-neutral-600">{item.movement_count}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>

		<!-- Detailed Movements Table -->
		{#if data.movementsReport.rows.length === 0}
			<div class="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
				<p class="font-medium text-neutral-900">No movements in this range</p>
				<p class="mt-1 text-sm text-neutral-500">Try a different date range, type, or category filter.</p>
			</div>
		{:else}
			<div class="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-xs print:border-neutral-300 print:shadow-none">
				<table class="min-w-full divide-y divide-neutral-200 text-left text-sm">
					<thead class="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
						<tr>
							<th class="px-4 py-3">Date</th>
							<th class="px-4 py-3">Product</th>
							<th class="px-4 py-3">Category</th>
							<th class="px-4 py-3">Type</th>
							<th class="px-4 py-3 text-right">Quantity</th>
							<th class="px-4 py-3">Reason</th>
							<th class="px-4 py-3">Note / Supplier</th>
							<th class="px-4 py-3">By</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-neutral-100">
						{#each data.movementsReport.rows as m (m.id)}
							<tr>
								<td class="px-4 py-2.5 whitespace-nowrap text-xs text-neutral-500">
									{formatDateTime(m.created_at)}
								</td>
								<td class="px-4 py-2.5">
									<div class="font-medium text-neutral-900">{m.product_name}</div>
									<div class="font-mono text-xs text-neutral-500">{m.sku}</div>
								</td>
								<td class="px-4 py-2.5 text-neutral-700">{m.category_name}</td>
								<td class="px-4 py-2.5 uppercase text-xs font-semibold {m.type === 'in' ? 'text-emerald-700' : 'text-red-700'}">
									{m.type}
								</td>
								<td class="px-4 py-2.5 text-right font-semibold whitespace-nowrap">
									{m.type === 'in' ? '+' : '-'}{m.quantity} {m.unit}
								</td>
								<td class="px-4 py-2.5 capitalize text-neutral-700">{m.reason}</td>
								<td class="px-4 py-2.5 text-xs text-neutral-600">
									{m.supplier ? `${m.supplier}${m.note ? ` · ${m.note}` : ''}` : (m.note ?? '—')}
								</td>
								<td class="px-4 py-2.5 text-xs text-neutral-700">{m.actor}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/if}
</div>
