<script lang="ts">
	import { navigating, page } from '$app/state';
	import LanguageToggle from '#lib/components/LanguageToggle.svelte';
	import { tr } from '#lib/locale.svelte';
	import type { Snippet } from 'svelte';

	let {
		data,
		children
	}: {
		data: { userEmail: string; role: 'admin' | 'staff'; isAdmin: boolean };
		children: Snippet;
	} = $props();

	const pathname = $derived(page.url.pathname);
</script>

<div class="min-h-screen overflow-x-hidden bg-cream text-ink">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-mustard focus:px-3.5 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
	>
		{tr('skipToContent')}
	</a>
	{#if navigating.to}
		<div class="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-mustard"></div>
	{/if}

	<header class="sticky top-0 z-30 border-b-2 border-mustard bg-navy text-surface shadow-xs print:hidden">
		<div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 sm:px-6">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<a
					href="/dashboard"
					class="flex min-h-[48px] shrink-0 items-center gap-2.5 text-base font-bold tracking-tight text-surface"
				>
					<span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-mustard text-xs font-extrabold text-ink">
						KS
					</span>
					<span>{tr('appName')}</span>
				</a>

				<div class="flex items-center gap-2">
					<LanguageToggle variant="header" />
					<span
						class="hidden rounded-full px-3 py-1 text-xs font-bold uppercase sm:inline-flex {data.isAdmin
							? 'bg-mustard text-ink'
							: 'bg-surface/15 text-surface'}"
					>
						{data.isAdmin ? tr('owner') : tr('staff')}
					</span>
					<form method="POST" action="/logout">
						<button
							type="submit"
							class="min-h-[48px] rounded-xl border border-surface/35 px-3.5 py-2 text-xs font-semibold text-surface hover:bg-surface/15"
						>
							{tr('logOut')}
						</button>
					</form>
				</div>
			</div>

			<nav class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
				<a
					href="/dashboard"
					aria-current={pathname.startsWith('/dashboard') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/dashboard'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					{tr('navDashboard')}
				</a>
				<a
					href="/products"
					aria-current={pathname.startsWith('/products') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/products'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					{tr('navItems')}
				</a>
				<a
					href="/stock/in"
					aria-current={pathname.startsWith('/stock/in') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/in'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					<span aria-hidden="true" class="h-2.5 w-2.5 rounded-full bg-sage-tint ring-2 ring-sage"></span>
					<span>{tr('navStockIn')}</span>
				</a>
				<a
					href="/stock/out"
					aria-current={pathname.startsWith('/stock/out') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/out'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					<span aria-hidden="true" class="h-2.5 w-2.5 rounded-full bg-terracotta-tint ring-2 ring-terracotta"></span>
					<span>{tr('navStockOut')}</span>
				</a>
				<a
					href="/stock/closing"
					aria-current={pathname.startsWith('/stock/closing') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/closing'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					{tr('navClosing')}
				</a>
				<a
					href="/stock/history"
					aria-current={pathname.startsWith('/stock/history') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/history'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					{tr('navHistory')}
				</a>
				<a
					href="/reports"
					aria-current={pathname.startsWith('/reports') ? 'page' : undefined}
					class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
						'/reports'
					)
						? 'bg-mustard text-ink'
						: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
				>
					{tr('navReports')}
				</a>
				{#if data.isAdmin}
					<a
						href="/settings"
						aria-current={pathname.startsWith('/settings') ? 'page' : undefined}
						class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors {pathname.startsWith(
							'/settings'
						)
							? 'bg-mustard text-ink'
							: 'text-surface/90 hover:bg-surface/15 hover:text-surface'}"
					>
						{tr('navSettings')}
					</a>
				{/if}
			</nav>
		</div>
	</header>

	<main id="main-content" class="mx-auto max-w-6xl px-4 py-6 sm:px-6">
		{@render children()}
	</main>
</div>
