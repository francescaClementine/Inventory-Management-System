<script lang="ts">
	import { navigating, page } from '$app/state';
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
		Skip to main content
	</a>
	{#if navigating.to}
		<div class="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-mustard"></div>
	{/if}

	<header class="sticky top-0 z-30 border-b-2 border-mustard bg-navy text-surface shadow-xs print:hidden">
		<div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
			<div class="flex items-center justify-between gap-3">
				<a href="/dashboard" class="flex shrink-0 items-center gap-2.5 text-base font-bold tracking-tight text-surface">
					<span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-mustard text-xs font-extrabold text-ink">
						IN
					</span>
					<span>Inventory</span>
				</a>
				<div class="flex items-center gap-2 text-xs sm:hidden">
					<span
						class="rounded-full px-2 py-0.5 font-semibold uppercase {data.isAdmin
							? 'bg-mustard text-ink'
							: 'bg-surface/15 text-surface'}"
					>
						{data.role}
					</span>
					<form method="POST" action="/logout">
						<button
							type="submit"
							class="min-h-[36px] rounded-lg border border-surface/30 px-2.5 py-1 text-xs font-medium text-surface hover:bg-surface/10"
						>
							Log out
						</button>
					</form>
				</div>
			</div>

			<nav class="flex items-center gap-1 overflow-x-auto pb-0.5 sm:flex-1 sm:gap-1.5 sm:px-4 sm:pb-0">
				<a
					href="/dashboard"
					aria-current={pathname.startsWith('/dashboard') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/dashboard'
					)
						? 'bg-mustard font-semibold text-ink'
						: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
				>
					Dashboard
				</a>
				<a
					href="/products"
					aria-current={pathname.startsWith('/products') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/products'
					)
						? 'bg-mustard font-semibold text-ink'
						: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
				>
					Products
				</a>
				<a
					href="/stock/in"
					aria-current={pathname.startsWith('/stock/in') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/in'
					)
						? 'bg-mustard font-semibold text-ink'
						: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
				>
					<span aria-hidden="true" class="h-2 w-2 rounded-full bg-sage-tint ring-1 ring-sage"></span>
					<span>Stock In</span>
				</a>
				<a
					href="/stock/out"
					aria-current={pathname.startsWith('/stock/out') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/out'
					)
						? 'bg-mustard font-semibold text-ink'
						: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
				>
					<span aria-hidden="true" class="h-2 w-2 rounded-full bg-terracotta-tint ring-1 ring-terracotta"></span>
					<span>Stock Out</span>
				</a>
				<a
					href="/stock/history"
					aria-current={pathname.startsWith('/stock/history') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/history'
					)
						? 'bg-mustard font-semibold text-ink'
						: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
				>
					History
				</a>
				<a
					href="/reports"
					aria-current={pathname.startsWith('/reports') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/reports'
					)
						? 'bg-mustard font-semibold text-ink'
						: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
				>
					Reports
				</a>
				{#if data.isAdmin}
					<a
						href="/settings"
						aria-current={pathname.startsWith('/settings') ? 'page' : undefined}
						class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
							'/settings'
						)
							? 'bg-mustard font-semibold text-ink'
							: 'text-surface/85 hover:bg-surface/10 hover:text-surface'}"
					>
						Settings
					</a>
				{/if}
			</nav>

			<div class="hidden items-center gap-2.5 text-xs sm:flex">
				<span class="max-w-[140px] truncate text-surface/80">{data.userEmail}</span>
				<span
					class="rounded-full px-2.5 py-0.5 font-semibold uppercase {data.isAdmin
						? 'bg-mustard text-ink'
						: 'bg-surface/15 text-surface'}"
				>
					{data.role}
				</span>
				<form method="POST" action="/logout">
					<button
						type="submit"
						class="min-h-[36px] rounded-lg border border-surface/30 px-2.5 py-1 text-xs font-medium text-surface hover:bg-surface/10"
					>
						Log out
					</button>
				</form>
			</div>
		</div>
	</header>

	<main id="main-content" class="mx-auto max-w-6xl px-4 py-6 sm:px-6">
		{@render children()}
	</main>
</div>
