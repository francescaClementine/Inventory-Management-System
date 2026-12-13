<script lang="ts">
	import { onMount } from 'svelte';
	import { navigating } from '$app/state';
	import ArrowDownLeft from '@lucide/svelte/icons/arrow-down-left';
	import ClockAlert from '@lucide/svelte/icons/clock-alert';
	import ShoppingCart from '@lucide/svelte/icons/shopping-cart';
	import Utensils from '@lucide/svelte/icons/utensils';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import MovementsChart, { type DailyMovementPoint } from '#lib/components/MovementsChart.svelte';
	import { formatCategoryName, formatUnit } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { DashboardSummary, ExpiringBatchItem, LowStockItem } from './+page.server';

	let {
		data
	}: {
		data: {
			summary: DashboardSummary;
			lowStock: LowStockItem[];
			movements7d: DailyMovementPoint[];
			expiringBatches: ExpiringBatchItem[];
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

	function formatShortDate(isoDate: string): string {
		return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC'
		});
	}

	function expiryBadgeText(daysLeft: number): string {
		if (daysLeft < 0) return tr('expiredBadge');
		if (daysLeft === 0) return tr('expiresTodayBadge');
		if (daysLeft === 1) return tr('expiresTomorrowBadge');
		return tr('expiresIn2dBadge');
	}
</script>

<div class="space-y-6">
	{#if showWelcome}
		<div class="rounded-2xl border-2 border-steel/40 border-l-4 border-l-steel bg-surface p-4 shadow-xs sm:p-5">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div class="space-y-1">
					<p class="text-base font-bold text-navy">{tr('welcomeTitle')}</p>
					<p class="text-sm text-ink-muted">
						{data.isAdmin ? tr('welcomeBodyOwner') : tr('welcomeBodyStaff')}
					</p>
				</div>
				<button
					type="button"
					onclick={dismissWelcome}
					class="min-h-[48px] shrink-0 self-start rounded-xl border-2 border-steel/45 bg-steel-tint px-4 py-2 text-sm font-semibold text-steel-ink hover:bg-steel/15"
				>
					{tr('gotIt')}
				</button>
			</div>
		</div>
	{/if}

	<!-- 3 giant mobile-first action buttons -->
	<div class="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
		<a
			href="/stock/in"
			class="flex min-h-[88px] items-center gap-4 rounded-2xl bg-sage p-5 text-surface shadow-sm transition-colors hover:bg-sage-hover active:scale-[0.99]"
		>
			<span class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface/20">
				<ArrowDownLeft class="h-7 w-7" aria-hidden="true" />
			</span>
			<div class="min-w-0">
				<span class="block text-xl font-bold leading-tight">{tr('btnStockCameIn')}</span>
				<span class="mt-0.5 block text-xs font-medium text-surface/90">{tr('btnStockCameInSub')}</span>
			</div>
		</a>

		<a
			href="/stock/out"
			class="flex min-h-[88px] items-center gap-4 rounded-2xl bg-terracotta p-5 text-surface shadow-sm transition-colors hover:bg-terracotta-hover active:scale-[0.99]"
		>
			<span class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface/20">
				<Utensils class="h-6 w-6" aria-hidden="true" />
			</span>
			<div class="min-w-0">
				<span class="block text-xl font-bold leading-tight">{tr('btnUsedWasted')}</span>
				<span class="mt-0.5 block text-xs font-medium text-surface/90">{tr('btnUsedWastedSub')}</span>
			</div>
		</a>

		<a
			href="/reports?tab=low-stock"
			class="flex min-h-[88px] items-center justify-between gap-3 rounded-2xl border-2 border-navy/20 bg-mustard p-5 text-ink shadow-sm transition-colors hover:bg-mustard-hover active:scale-[0.99]"
		>
			<div class="flex min-w-0 items-center gap-4">
				<span class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-mustard">
					<ShoppingCart class="h-6 w-6" aria-hidden="true" />
				</span>
				<div class="min-w-0">
					<span class="block text-xl font-bold leading-tight text-ink">{tr('btnWhatToBuy')}</span>
					<span class="mt-0.5 block text-xs font-semibold text-ink/85">{tr('btnWhatToBuySub')}</span>
				</div>
			</div>
			{#if data.summary.low_stock_count > 0}
				<span class="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-full bg-navy px-2.5 text-sm font-extrabold text-surface tabular-nums">
					{data.summary.low_stock_count}
				</span>
			{/if}
		</a>
	</div>

	{#if isLoading}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
			{#each [1, 2, 3, 4, 5] as idx (idx)}
				<div class="h-28 animate-pulse rounded-xl border border-border-warm bg-surface p-5">
					<div class="h-3 w-24 rounded bg-cream-dark"></div>
					<div class="mt-4 h-7 w-20 rounded bg-cream-dark"></div>
				</div>
			{/each}
		</div>
		<div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
			<div class="h-80 animate-pulse rounded-xl border border-border-warm bg-surface"></div>
			<div class="h-80 animate-pulse rounded-xl border border-border-warm bg-surface"></div>
		</div>
	{:else if data.summary.total_products === 0}
		<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
			<h2 class="text-lg font-bold text-ink">{tr('emptyStoreTitle')}</h2>
			<p class="mt-1.5 text-sm text-ink-muted">
				{data.isAdmin ? tr('emptyStoreOwner') : tr('emptyStoreStaff')}
			</p>
			<div class="mt-5 flex flex-wrap justify-center gap-3">
				{#if data.isAdmin}
					<a
						href="/settings/categories"
						class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream-dark"
					>
						{tr('manageCategories')}
					</a>
					<a
						href="/products/new"
						class="inline-flex min-h-[48px] items-center rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-surface hover:bg-navy-hover"
					>
						{tr('addItem')}
					</a>
				{:else}
					<a
						href="/products"
						class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream-dark"
					>
						{tr('viewItems')}
					</a>
				{/if}
			</div>
		</div>
	{:else}
		<!-- Summary cards below -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
			<div class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-ink-muted">{tr('totalItems')}</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-navy tabular-nums">
					{data.summary.total_products}
				</p>
				<p class="mt-1 text-xs font-medium text-ink-muted">{tr('activeStoreItems')}</p>
			</div>

			<div class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-ink-muted">
					{tr('totalStockValue')}
				</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-navy tabular-nums">
					₹{formatMoney(data.summary.total_stock_value)}
				</p>
				<p class="mt-1 text-xs font-medium text-ink-muted">{tr('basedOnPricePaid')}</p>
			</div>

			<div
				class="rounded-xl border-2 p-5 shadow-xs {data.summary.low_stock_count > 0
					? 'border-mustard bg-mustard-tint'
					: 'border-border-warm bg-surface'}"
			>
				<p class="text-xs font-bold uppercase tracking-wide text-ink-muted">{tr('lowStockItems')}</p>
				<p
					class="mt-2 text-3xl font-bold tracking-tight tabular-nums {data.summary.low_stock_count > 0
						? 'text-mustard-ink'
						: 'text-navy'}"
				>
					{data.summary.low_stock_count}
				</p>
				<p class="mt-1 text-xs font-medium text-ink-muted">{tr('atOrBelowAlert')}</p>
			</div>

			<a
				href="#expiring-2-days"
				class="block rounded-xl border-2 p-5 shadow-xs transition-colors {data.expiringBatches.length > 0
					? 'border-terracotta bg-terracotta-tint hover:bg-terracotta-tint/80'
					: 'border-border-warm bg-surface hover:bg-cream/50'}"
			>
				<p class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide {data.expiringBatches.length > 0 ? 'text-terracotta-ink' : 'text-ink-muted'}">
					<ClockAlert class="h-4 w-4 shrink-0" aria-hidden="true" />
					<span>{tr('expiringCardTitle')}</span>
				</p>
				<p
					class="mt-2 text-3xl font-bold tracking-tight tabular-nums {data.expiringBatches.length > 0
						? 'text-terracotta'
						: 'text-navy'}"
				>
					{data.expiringBatches.length}
				</p>
				<p class="mt-1 text-xs font-medium text-ink-muted">{tr('expiringCardSub')}</p>
			</a>

			<div class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<p class="text-xs font-bold uppercase tracking-wide text-ink-muted">{tr('usedOutToday')}</p>
				<p class="mt-2 text-3xl font-bold tracking-tight text-terracotta tabular-nums">
					{data.summary.today_stock_out}
				</p>
				<p class="mt-1 text-xs font-medium text-ink-muted">{tr('unitsTakenToday')}</p>
			</div>
		</div>

		<!-- Expiring in 2 days & Low-stock lists -->
		<div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
			<section
				id="expiring-2-days"
				class="rounded-xl border-2 bg-surface p-5 shadow-xs {data.expiringBatches.length > 0
					? 'border-terracotta/50'
					: 'border-border-warm'}"
			>
				<div class="mb-4 flex items-center justify-between gap-2">
					<div>
						<h2 class="flex items-center gap-2 text-base font-bold text-navy">
							<ClockAlert class="h-5 w-5 text-terracotta" aria-hidden="true" />
							<span>{tr('expiringListTitle')}</span>
						</h2>
						<p class="text-xs font-medium text-ink-muted">{tr('expiringListSub')}</p>
					</div>
					{#if data.expiringBatches.length > 0}
						<span class="rounded-full bg-terracotta px-3 py-1 text-xs font-bold text-surface tabular-nums">
							{data.expiringBatches.length}
						</span>
					{/if}
				</div>

				{#if data.expiringBatches.length === 0}
					<div class="rounded-xl border-2 border-dashed border-sage/45 bg-sage-tint/70 p-6 text-center">
						<p class="text-sm font-bold text-sage-ink">{tr('noExpiringItems')}</p>
						<p class="mt-1 text-xs font-medium text-ink-muted">{tr('noExpiringSub')}</p>
					</div>
				{:else}
					<ul class="divide-y divide-border-warm">
						{#each data.expiringBatches as batch (batch.batch_id)}
							<li class="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-center gap-2">
										<span class="text-navy">
											<CategoryIcon category={batch.category_name} class="h-4 w-4" />
										</span>
										<p class="truncate text-sm font-bold text-ink">{batch.name}</p>
										<span
											class="inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold {batch.days_left <=
											0
												? 'bg-terracotta text-surface'
												: 'bg-mustard text-ink'}"
										>
											{expiryBadgeText(batch.days_left)}
										</span>
									</div>
									<p class="mt-1 text-xs font-medium text-ink-muted tabular-nums">
										<span class="font-bold text-ink">
											{batch.remaining_quantity} {formatUnit(batch.unit, localeState.current)}
										</span>
										<span> · {tr('batchUseBefore')}: {formatShortDate(batch.use_before)}</span>
										{#if batch.category_name}
											<span> · {formatCategoryName(batch.category_name, localeState.current)}</span>
										{/if}
									</p>
								</div>

								<a
									href="/stock/out?product={batch.product_id}"
									class="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center rounded-xl bg-terracotta px-4 py-2 text-xs font-bold text-surface hover:bg-terracotta-hover sm:w-auto"
								>
									{tr('useFirstBtn')}
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</section>

			<section class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
				<div class="mb-4 flex items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-bold text-navy">{tr('lowStockAlertsTitle')}</h2>
						<p class="text-xs font-medium text-ink-muted">{tr('lowStockAlertsSub')}</p>
					</div>
					{#if data.lowStock.length > 0}
						<span class="rounded-full bg-mustard px-3 py-1 text-xs font-bold text-ink tabular-nums">
							{data.lowStock.length}
						</span>
					{/if}
				</div>

				{#if data.lowStock.length === 0}
					<div class="rounded-xl border-2 border-dashed border-sage/45 bg-sage-tint/70 p-6 text-center">
						<p class="text-sm font-bold text-sage-ink">{tr('allStockHealthy')}</p>
						<p class="mt-1 text-xs font-medium text-ink-muted">{tr('noLowStockItems')}</p>
					</div>
				{:else}
					<ul class="divide-y divide-border-warm">
						{#each data.lowStock as item (item.id)}
							<li class="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-center gap-2">
										<span class="text-navy">
											<CategoryIcon category={item.category_name} class="h-4 w-4" />
										</span>
										<p class="truncate text-sm font-bold text-ink">{item.name}</p>
										{#if Number(item.current_stock) <= 0}
											<span
												class="inline-flex shrink-0 items-center rounded-full bg-terracotta px-2.5 py-0.5 text-[11px] font-bold text-surface"
											>
												{tr('outOfStock')}
											</span>
										{:else}
											<span
												class="inline-flex shrink-0 items-center rounded-full bg-mustard px-2.5 py-0.5 text-[11px] font-bold text-ink"
											>
												{tr('lowStock')}
											</span>
										{/if}
									</div>
									<p class="mt-1 text-xs font-medium text-ink-muted tabular-nums">
										{#if item.category_name}
											<span>{formatCategoryName(item.category_name, localeState.current)} · </span>
										{/if}
										<span
											class="font-bold {Number(item.current_stock) <= 0
												? 'text-terracotta'
												: 'text-mustard-ink'}"
										>
											{item.current_stock} {formatUnit(item.unit, localeState.current)}
										</span>
										<span>/ {tr('alertAtLabel')} {item.low_stock_threshold} {formatUnit(item.unit, localeState.current)}</span>
									</p>
								</div>

								<a
									href="/stock/in?product={item.id}"
									class="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center rounded-xl bg-sage px-4 py-2 text-xs font-bold text-surface hover:bg-sage-hover sm:w-auto"
								>
									{tr('navStockIn')}
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		</div>

		<section class="rounded-xl border border-border-warm bg-surface p-5 shadow-xs">
			<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
				<div>
					<h2 class="text-base font-bold text-navy">{tr('last7DaysTitle')}</h2>
					<p class="text-xs font-medium text-ink-muted">{tr('last7DaysSub')}</p>
				</div>
				{#if !hasAnyMovements7d}
					<span class="rounded-full border border-steel/40 bg-steel-tint px-3 py-1 text-xs font-semibold text-steel-ink">
						{tr('noActivity7d')}
					</span>
				{/if}
			</div>
			<MovementsChart days={data.movements7d} />
		</section>
	{/if}
</div>
