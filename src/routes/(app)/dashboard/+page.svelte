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
		<div class="rounded-2xl border border-steel/35 border-l-4 border-l-steel bg-surface p-4 shadow-xs sm:p-5">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div class="space-y-1">
					<p class="text-sm font-semibold text-navy">
						Welcome to the Hardware Inventory Demo
					</p>
					<p class="text-xs text-ink-muted sm:text-sm">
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
					class="min-h-[40px] shrink-0 self-start rounded-lg border border-steel/40 bg-steel-tint px-3.5 py-1.5 text-xs font-semibold text-steel-ink hover:bg-steel/15"
				>
					Got it
				</button>
			</div>
		</div>
	{/if}

	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">Dashboard</h1>
			<p class="text-sm text-ink-muted">Inventory snapshot, alerts, and 7-day activity.</p>
		</div>
		<div class="flex gap-2">
			<a
				href="/stock/in"
				class="min-h-[44px] flex-1 rounded-xl bg-sage px-4 py-2.5 text-center text-sm font-semibold text-surface hover:bg-sage-hover sm:flex-none"
			>
				+ Stock In
			</a>
			<a
				href="/stock/out"
				class="min-h-[44px] flex-1 rounded-xl bg-terracotta px-4 py-2.5 text-center text-sm font-semibold text-surface hover:bg-terracotta-hover sm:flex-none"
			>
				- Stock Out
			</a>
		</div>
	</div>

	{#if isLoading}
		<!-- Loading skeletons -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each [1, 2, 3, 4] as idx (idx)}
				<div class="h-28 animate-pulse rounded-xl border border-border-warm bg-surface p-5">
					<div class="h-3 w-24 rounded bg-cream-dark"></div>
					<div class="mt-4 h-7 w-20 rounded bg-cream-dark"></div>
				</div>
			{/each}
		</div>
		<div class="grid grid-cols-1 gap-5 lg:grid-cols-5">
			<div class="h-80 animate-pulse rounded-xl border border-border-warm bg-surface lg:col-span-3"></div>
			<div class="h-80 animate-pulse rounded-xl border border-border-warm bg-surface lg:col-span-2"></div>
		</div>
	{:else if data.summary.total_products === 0}
		<!-- Empty state for a fresh database -->
		<div class="rounded-2xl border border-dashed border-border-input bg-surface p-10 text-center">
			<h2 class="text-lg font-semibold text-ink">Your inventory is empty</h2>
			<p class="mt-1 text-sm text-ink-muted">
				{data.isAdmin
					? 'Create categories and add your first products to start tracking stock.'
					: 'Products added by an admin will appear here with stock levels and alerts.'}
			</p>
			<div class="mt-5 flex flex-wrap justify-center gap-3">
				{#if data.isAdmin}
					<a
						href="/settings/categories"
						class="rounded-lg border border-border-input bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-cream-dark"
					>
						Manage categories
					</a>
					<a
						href="/products/new"
						class="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover"
					>
						+ Add product
					</a>
				{:else}
					<a
						href="/products"
						class="rounded-lg border border-border-input bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-cream-dark"
					>
						View products
					</a>
				{/if}
			</div>
		</div>
	{:else}
		<!-- Summary cards (stack on mobile) -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-ink-muted">Total products</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-navy tabular-nums">
					{data.summary.total_products}
				</p>
				<p class="mt-1 text-xs text-ink-muted">Active catalog items</p>
			</div>

			<div class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-ink-muted">
					Total stock value
				</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-navy tabular-nums">
					₹{formatMoney(data.summary.total_stock_value)}
				</p>
				<p class="mt-1 text-xs text-ink-muted">At cost price</p>
			</div>

			<div
				class="rounded-xl border p-5 shadow-xs {data.summary.low_stock_count > 0
					? 'border-mustard bg-mustard-tint'
					: 'border-border-warm bg-surface'}"
			>
				<p class="text-xs font-medium uppercase tracking-wide text-ink-muted">Low-stock items</p>
				<p
					class="mt-2 text-3xl font-bold tracking-tight tabular-nums {data.summary.low_stock_count > 0
						? 'text-mustard-ink'
						: 'text-navy'}"
				>
					{data.summary.low_stock_count}
				</p>
				<p class="mt-1 text-xs text-ink-muted">At or below threshold</p>
			</div>

			<div class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<p class="text-xs font-medium uppercase tracking-wide text-ink-muted">Today's stock out</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-terracotta tabular-nums">
					{data.summary.today_stock_out}
				</p>
				<p class="mt-1 text-xs text-ink-muted">Total units issued today</p>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-5 lg:grid-cols-5">
			<!-- 7-day movement chart -->
			<section class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs lg:col-span-3">
				<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-semibold text-navy">Last 7 days movements</h2>
						<p class="text-xs text-ink-muted">Daily stock in vs stock out</p>
					</div>
					{#if !hasAnyMovements7d}
						<span class="rounded-full border border-steel/30 bg-steel-tint px-2.5 py-1 text-xs font-medium text-steel-ink">
							No movements in last 7 days
						</span>
					{/if}
				</div>
				<MovementsChart days={data.movements7d} />
			</section>

			<!-- Low-stock alerts list -->
			<section class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs lg:col-span-2">
				<div class="mb-4 flex items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-semibold text-navy">Low-stock alerts</h2>
						<p class="text-xs text-ink-muted">Items needing restock</p>
					</div>
					{#if data.lowStock.length > 0}
						<span class="rounded-full bg-mustard px-2.5 py-0.5 text-xs font-bold text-ink tabular-nums">
							{data.lowStock.length}
						</span>
					{/if}
				</div>

				{#if data.lowStock.length === 0}
					<div class="rounded-xl border border-dashed border-sage/40 bg-sage-tint/60 p-6 text-center">
						<p class="text-sm font-medium text-sage-ink">All stock levels healthy</p>
						<p class="mt-1 text-xs text-ink-muted">No products are at or below threshold.</p>
					</div>
				{:else}
					<ul class="divide-y divide-border-warm">
						{#each data.lowStock as item (item.id)}
							<li class="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-center gap-2">
										<p class="truncate text-sm font-semibold text-ink">{item.name}</p>
										{#if Number(item.current_stock) <= 0}
											<span
												class="inline-flex shrink-0 items-center rounded-full bg-terracotta px-2 py-0.5 text-[11px] font-semibold text-surface"
											>
												Out of stock
											</span>
										{:else}
											<span
												class="inline-flex shrink-0 items-center rounded-full bg-mustard px-2 py-0.5 text-[11px] font-semibold text-ink"
											>
												Low stock
											</span>
										{/if}
									</div>
									<p class="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
										{item.sku} ·
										<span
											class="font-sans font-semibold {Number(item.current_stock) <= 0
												? 'text-terracotta'
												: 'text-mustard-ink'}"
										>
											{item.current_stock} {item.unit}
										</span>
										<span class="font-sans text-ink-muted">
											/ min {item.low_stock_threshold} {item.unit}
										</span>
									</p>
								</div>

								<a
									href="/stock/in?product={item.id}"
									class="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-lg bg-sage px-3.5 py-2 text-xs font-semibold text-surface hover:bg-sage-hover sm:w-auto"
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
