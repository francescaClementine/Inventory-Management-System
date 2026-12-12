<script lang="ts">
	import { onMount } from 'svelte';
	import { navigating } from '$app/state';
	import MovementsChart, { type DailyMovementPoint } from '#lib/components/MovementsChart.svelte';
	import type { DashboardSummary, LowStockItem } from './+page.server';

	let {
		data
	}: {
		data: {
			summary: DashboardSummary;
			lowStock: LowStockItem[];
			movements7d: DailyMovementPoint[];
			isAdmin: boolean;
		};
	} = $props();

	let showWelcome = $state(false);
	onMount(() => {
		showWelcome = localStorage.getItem('inventory_demo_welcome_v1') !== '1';
	});

	function dismissWelcome() {
		showWelcome = false;
		localStorage.setItem('inventory_demo_welcome_v1', '1');
	}

	const isLoading = $derived(Boolean(navigating.to?.url.pathname === '/dashboard'));
	const hasAnyMovements7d = $derived(
		data.movements7d.some((d) => Number(d.stock_in) > 0 || Number(d.stock_out) > 0)
	);

	function formatMoney(value: number): string {
		return Number(value).toLocaleString('en-IN', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	}
</script>

<div class="space-y-6">
	{#if showWelcome}
		<div class="rounded-2xl border border-slate-200 border-l-4 border-l-amber-600 bg-white p-4 shadow-xs sm:p-5">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div class="space-y-1">
					<p class="text-sm font-semibold text-slate-900">
						Welcome to the Hardware Inventory Demo
					</p>
					<p class="text-xs text-slate-600 sm:text-sm">
						Explore live stock alerts below, test <strong>Stock In</strong> / <strong>Stock Out</strong>
						(negative stock is blocked automatically), or export CSV/PDF in <strong>Reports</strong>.
						{#if data.isAdmin}
							You can restore this dataset anytime in <strong>Settings</strong>.
						{/if}
					</p>
				</div>
				<button
					type="button"
					onclick={dismissWelcome}
					class="min-h-[40px] shrink-0 self-start rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
				>
					Got it
				</button>
			</div>
		</div>
	{/if}

	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Dashboard</h1>
			<p class="text-sm text-neutral-500">Inventory snapshot, alerts, and 7-day activity.</p>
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

	{#if isLoading}
		<!-- Loading skeletons -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each [1, 2, 3, 4] as idx (idx)}
				<div class="h-28 animate-pulse rounded-xl border border-neutral-200 bg-white p-5">
					<div class="h-3 w-24 rounded bg-neutral-200"></div>
					<div class="mt-4 h-7 w-20 rounded bg-neutral-200"></div>
				</div>
			{/each}
		</div>
		<div class="grid grid-cols-1 gap-5 lg:grid-cols-5">
			<div class="h-80 animate-pulse rounded-xl border border-neutral-200 bg-white lg:col-span-3"></div>
			<div class="h-80 animate-pulse rounded-xl border border-neutral-200 bg-white lg:col-span-2"></div>
		</div>
	{:else if data.summary.total_products === 0}
		<!-- Empty state for a fresh database -->
		<div class="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
			<h2 class="text-lg font-semibold text-neutral-900">Your inventory is empty</h2>
			<p class="mt-1 text-sm text-neutral-500">
				{data.isAdmin
					? 'Create categories and add your first products to start tracking stock.'
					: 'Products added by an admin will appear here with stock levels and alerts.'}
			</p>
			<div class="mt-5 flex flex-wrap justify-center gap-3">
				{#if data.isAdmin}
					<a
						href="/settings/categories"
						class="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
					>
						Manage categories
					</a>
					<a
						href="/products/new"
						class="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
					>
						+ Add product
					</a>
				{:else}
					<a
						href="/products"
						class="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
					>
						View products
					</a>
				{/if}
			</div>
		</div>
	{:else}
		<!-- Summary cards (stack on mobile) -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-neutral-500">Total products</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
					{data.summary.total_products}
				</p>
				<p class="mt-1 text-xs text-neutral-500">Active catalog items</p>
			</div>

			<div class="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-neutral-500">
					Total stock value
				</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
					₹{formatMoney(data.summary.total_stock_value)}
				</p>
				<p class="mt-1 text-xs text-neutral-500">At cost price</p>
			</div>

			<div
				class="rounded-xl border p-5 shadow-xs {data.summary.low_stock_count > 0
					? 'border-amber-300 bg-amber-50/50'
					: 'border-slate-200 bg-white'}"
			>
				<p class="text-xs font-medium uppercase tracking-wide text-slate-600">Low-stock items</p>
				<p
					class="mt-2 text-3xl font-bold tracking-tight tabular-nums {data.summary.low_stock_count > 0
						? 'text-amber-900'
						: 'text-slate-900'}"
				>
					{data.summary.low_stock_count}
				</p>
				<p class="mt-1 text-xs text-slate-600">At or below threshold</p>
			</div>

			<div class="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-neutral-500">Today's stock out</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
					{data.summary.today_stock_out}
				</p>
				<p class="mt-1 text-xs text-neutral-500">Total units issued today</p>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-5 lg:grid-cols-5">
			<!-- 7-day movement chart -->
			<section class="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs lg:col-span-3">
				<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-semibold text-neutral-900">Last 7 days movements</h2>
						<p class="text-xs text-neutral-500">Daily stock in vs stock out</p>
					</div>
					{#if !hasAnyMovements7d}
						<span class="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-500">
							No movements in last 7 days
						</span>
					{/if}
				</div>
				<MovementsChart days={data.movements7d} />
			</section>

			<!-- Low-stock alerts list -->
			<section class="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs lg:col-span-2">
				<div class="mb-4 flex items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-semibold text-neutral-900">Low-stock alerts</h2>
						<p class="text-xs text-neutral-500">Items needing restock</p>
					</div>
					{#if data.lowStock.length > 0}
						<span class="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
							{data.lowStock.length}
						</span>
					{/if}
				</div>

				{#if data.lowStock.length === 0}
					<div class="rounded-xl border border-dashed border-neutral-200 bg-neutral-50 p-6 text-center">
						<p class="text-sm font-medium text-neutral-800">All stock levels healthy</p>
						<p class="mt-1 text-xs text-neutral-500">No products are at or below threshold.</p>
					</div>
				{:else}
					<ul class="divide-y divide-neutral-100">
						{#each data.lowStock as item (item.id)}
							<li class="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-center gap-2">
										<p class="truncate text-sm font-semibold text-slate-900">{item.name}</p>
										{#if Number(item.current_stock) <= 0}
											<span
												class="inline-flex shrink-0 items-center rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-800"
											>
												Out of stock
											</span>
										{:else}
											<span
												class="inline-flex shrink-0 items-center rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900"
											>
												Low stock
											</span>
										{/if}
									</div>
									<p class="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
										{item.sku} ·
										<span
											class="font-sans font-semibold {Number(item.current_stock) <= 0
												? 'text-red-800'
												: 'text-amber-900'}"
										>
											{item.current_stock} {item.unit}
										</span>
										<span class="font-sans text-slate-600">
											/ min {item.low_stock_threshold} {item.unit}
										</span>
									</p>
								</div>

								<a
									href="/stock/in?product={item.id}"
									class="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 sm:w-auto"
								>
									Stock In
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		</div>
	{/if}
</div>
