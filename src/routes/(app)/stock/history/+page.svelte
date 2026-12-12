<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import type { StockMovementRow } from '#lib/server/stock';

	interface PageData {
		movements: StockMovementRow[];
		products: Array<{ id: string; name: string; sku: string; is_archived: boolean }>;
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
		return a.full_name || a.name || a.email || (a.role ? `${a.role}` : m.created_by.slice(0, 8));
	}
</script>

<div class="space-y-5">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Stock History</h1>
			<p class="text-sm text-neutral-500">
				{data.totalCount} {data.totalCount === 1 ? 'movement' : 'movements'} recorded
			</p>
		</div>
		<div class="flex gap-2">
			<a
				href="/stock/in"
				class="min-h-[44px] flex-1 rounded-xl bg-emerald-700 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-800 sm:flex-none"
			>
				+ Stock In
			</a>
			<a
				href="/stock/out"
				class="min-h-[44px] flex-1 rounded-xl bg-red-700 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-red-800 sm:flex-none"
			>
				- Stock Out
			</a>
		</div>
	</div>

	<form
		onsubmit={applyFilters}
		class="grid gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs sm:grid-cols-12 sm:items-end"
	>
		<div class="sm:col-span-4">
			<label for="filter-product" class="mb-1 block text-xs font-medium text-neutral-600">
				Product
			</label>
			<select
				id="filter-product"
				bind:value={productFilter}
				onchange={() => applyFilters()}
				class="min-h-[44px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			>
				<option value="">All products</option>
				{#each data.products as p (p.id)}
					<option value={p.id}>
						{p.name} ({p.sku}){p.is_archived ? ' [Archived]' : ''}
					</option>
				{/each}
			</select>
		</div>

		<div class="sm:col-span-2">
			<label for="filter-type" class="mb-1 block text-xs font-medium text-neutral-600">
				Type
			</label>
			<select
				id="filter-type"
				bind:value={typeFilter}
				onchange={() => applyFilters()}
				class="min-h-[44px] w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			>
				<option value="">All types</option>
				<option value="in">Stock In</option>
				<option value="out">Stock Out</option>
			</select>
		</div>

		<div class="sm:col-span-2">
			<label for="filter-from" class="mb-1 block text-xs font-medium text-neutral-600">
				From date
			</label>
			<input
				id="filter-from"
				type="date"
				bind:value={fromDate}
				class="min-h-[44px] w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
		</div>

		<div class="sm:col-span-2">
			<label for="filter-to" class="mb-1 block text-xs font-medium text-neutral-600">
				To date
			</label>
			<input
				id="filter-to"
				type="date"
				bind:value={toDate}
				class="min-h-[44px] w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
		</div>

		<div class="flex gap-2 sm:col-span-2">
			<button
				type="submit"
				class="min-h-[44px] flex-1 rounded-lg bg-neutral-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-neutral-800"
			>
				Filter
			</button>
			{#if hasActiveFilters}
				<a
					href="/stock/history"
					class="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
				>
					Reset
				</a>
			{/if}
		</div>
	</form>

	{#if isLoading}
		<div class="space-y-3">
			{#each [1, 2, 3] as idx (idx)}
				<div class="h-20 animate-pulse rounded-xl border border-neutral-200 bg-white"></div>
			{/each}
		</div>
	{:else if data.movements.length === 0}
		<div class="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
			<p class="text-base font-medium text-neutral-900">
				{hasActiveFilters ? 'No movements match your filters' : 'No stock movements yet'}
			</p>
			<p class="mt-1 text-sm text-neutral-500">
				{hasActiveFilters
					? 'Try clearing your filters or expanding the date range.'
					: 'Record a Stock In or Stock Out to start the audit trail.'}
			</p>
		</div>
	{:else}
		<!-- Desktop table -->
		<div class="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-xs md:block">
			<table class="min-w-full divide-y divide-neutral-200 text-left text-sm">
				<thead class="bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
					<tr>
						<th class="px-4 py-3">Date</th>
						<th class="px-4 py-3">Product</th>
						<th class="px-4 py-3">Type</th>
						<th class="px-4 py-3 text-right">Quantity</th>
						<th class="px-4 py-3">Reason</th>
						<th class="px-4 py-3">Supplier / Note</th>
						<th class="px-4 py-3">By</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-neutral-100">
					{#each data.movements as m (m.id)}
						<tr class="hover:bg-neutral-50/50">
							<td class="px-4 py-3 whitespace-nowrap text-xs text-neutral-500">
								{formatDateTime(m.created_at)}
							</td>
							<td class="px-4 py-3">
								<div class="font-medium text-neutral-900">{m.product?.name ?? 'Unknown'}</div>
								<div class="font-mono text-xs text-neutral-500">{m.product?.sku ?? ''}</div>
							</td>
							<td class="px-4 py-3">
								<span
									class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase {m.type ===
									'in'
										? 'bg-emerald-100 text-emerald-800'
										: 'bg-red-100 text-red-800'}"
								>
									{m.type}
								</span>
							</td>
							<td
								class="px-4 py-3 text-right font-semibold whitespace-nowrap {m.type === 'in'
									? 'text-emerald-700'
									: 'text-red-700'}"
							>
								{m.type === 'in' ? '+' : '-'}{m.quantity} {m.product?.unit ?? ''}
							</td>
							<td class="px-4 py-3 capitalize text-neutral-700">{m.reason}</td>
							<td class="px-4 py-3 text-xs text-neutral-600">
								{#if m.supplier}
									<span class="font-medium text-neutral-800">{m.supplier}</span>
									{#if m.note}
										· {m.note}
									{/if}
								{:else}
									{m.note ?? '—'}
								{/if}
							</td>
							<td class="px-4 py-3 text-xs font-medium text-neutral-700">
								{actorLabel(m)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<!-- Mobile cards -->
		<div class="space-y-3 md:hidden">
			{#each data.movements as m (m.id)}
				<div class="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs">
					<div class="flex items-start justify-between gap-2">
						<div>
							<p class="font-semibold text-neutral-900">{m.product?.name ?? 'Unknown'}</p>
							<p class="font-mono text-xs text-neutral-500">{m.product?.sku ?? ''}</p>
						</div>
						<span
							class="rounded-full px-2.5 py-1 text-xs font-bold {m.type === 'in'
								? 'bg-emerald-100 text-emerald-800'
								: 'bg-red-100 text-red-800'}"
						>
							{m.type === 'in' ? '+' : '-'}{m.quantity} {m.product?.unit ?? ''}
						</span>
					</div>

					<div class="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
						<span class="rounded bg-neutral-100 px-2 py-0.5 font-medium capitalize text-neutral-800">
							{m.reason}
						</span>
						<span>by <strong class="text-neutral-800">{actorLabel(m)}</strong></span>
						<span>· {formatDateTime(m.created_at)}</span>
					</div>

					{#if m.supplier || m.note}
						<p class="mt-2 border-t border-neutral-100 pt-2 text-xs text-neutral-600">
							{m.supplier ? `${m.supplier}${m.note ? ` · ${m.note}` : ''}` : m.note}
						</p>
					{/if}
				</div>
			{/each}
		</div>

		{#if data.totalPages > 1}
			<div class="flex items-center justify-between border-t border-neutral-200 pt-4 text-sm">
				<span class="text-neutral-500 tabular-nums">Page {data.page} of {data.totalPages}</span>
				<div class="flex gap-2">
					{#if data.page > 1}
						<a
							href={buildUrl(data.page - 1)}
							class="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-medium text-neutral-700 hover:bg-neutral-50"
						>
							Previous
						</a>
					{:else}
						<span
							class="inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-neutral-200 bg-neutral-100 px-3.5 py-2 text-neutral-400"
						>
							Previous
						</span>
					{/if}

					{#if data.page < data.totalPages}
						<a
							href={buildUrl(data.page + 1)}
							class="inline-flex min-h-[44px] items-center rounded-lg border border-neutral-300 bg-white px-3.5 py-2 font-medium text-neutral-700 hover:bg-neutral-50"
						>
							Next
						</a>
					{:else}
						<span
							class="inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-neutral-200 bg-neutral-100 px-3.5 py-2 text-neutral-400"
						>
							Next
						</span>
					{/if}
				</div>
			</div>
		{/if}
	{/if}
</div>
