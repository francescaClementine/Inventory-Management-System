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

<div class="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
	>
		Skip to main content
	</a>
	{#if navigating.to}
		<div class="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-amber-600"></div>
	{/if}

	<header class="sticky top-0 z-30 border-b border-slate-200 bg-white print:hidden">
		<div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
			<div class="flex items-center justify-between gap-3">
				<a href="/dashboard" class="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-slate-900">
					<span class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-extrabold text-amber-400">
						IN
					</span>
					<span>Inventory</span>
				</a>
				<div class="flex items-center gap-2 text-xs text-slate-600 sm:hidden">
					<span
						class="rounded-full px-2 py-0.5 font-medium uppercase {data.isAdmin
							? 'bg-slate-900 text-amber-300'
							: 'bg-slate-200 text-slate-800'}"
					>
						{data.role}
					</span>
					<form method="POST" action="/logout">
						<button
							type="submit"
							class="min-h-[36px] rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
						? 'bg-slate-900 text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
				>
					Dashboard
				</a>
				<a
					href="/products"
					aria-current={pathname.startsWith('/products') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/products'
					)
						? 'bg-slate-900 text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
				>
					Products
				</a>
				<a
					href="/stock/in"
					aria-current={pathname.startsWith('/stock/in') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/in'
					)
						? 'bg-slate-900 text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
				>
					<span aria-hidden="true" class="h-2 w-2 rounded-full bg-emerald-500"></span>
					<span>Stock In</span>
				</a>
				<a
					href="/stock/out"
					aria-current={pathname.startsWith('/stock/out') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/out'
					)
						? 'bg-slate-900 text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
				>
					<span aria-hidden="true" class="h-2 w-2 rounded-full bg-red-500"></span>
					<span>Stock Out</span>
				</a>
				<a
					href="/stock/history"
					aria-current={pathname.startsWith('/stock/history') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/history'
					)
						? 'bg-slate-900 text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
				>
					History
				</a>
				<a
					href="/reports"
					aria-current={pathname.startsWith('/reports') ? 'page' : undefined}
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/reports'
					)
						? 'bg-slate-900 text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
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
							? 'bg-slate-900 text-white'
							: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
					>
						Settings
					</a>
				{/if}
			</nav>

			<div class="hidden items-center gap-2 text-xs text-slate-600 sm:flex">
				<span class="max-w-[140px] truncate">{data.userEmail}</span>
				<span
					class="rounded-full px-2 py-0.5 font-medium uppercase {data.isAdmin
						? 'bg-slate-900 text-amber-300'
						: 'bg-slate-200 text-slate-800'}"
				>
					{data.role}
				</span>
				<form method="POST" action="/logout">
					<button
						type="submit"
						class="min-h-[36px] rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
