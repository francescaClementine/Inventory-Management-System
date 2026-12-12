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

<div class="min-h-screen overflow-x-hidden bg-neutral-50 text-neutral-900">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-neutral-900 focus:px-3.5 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
	>
		Skip to main content
	</a>
	{#if navigating.to}
		<div class="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-neutral-900"></div>
	{/if}

	<header class="sticky top-0 z-30 border-b border-neutral-200 bg-white print:hidden">
		<div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
			<div class="flex items-center justify-between gap-3">
				<a href="/dashboard" class="shrink-0 text-base font-bold tracking-tight text-neutral-900">
					Inventory
				</a>
				<div class="flex items-center gap-2 text-xs text-neutral-500 sm:hidden">
					<span
						class="rounded-full px-2 py-0.5 font-medium uppercase {data.isAdmin
							? 'bg-neutral-900 text-white'
							: 'bg-neutral-200 text-neutral-700'}"
					>
						{data.role}
					</span>
					<form method="POST" action="/logout">
						<button
							type="submit"
							class="min-h-[36px] rounded-lg border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
						>
							Log out
						</button>
					</form>
				</div>
			</div>

			<nav class="flex items-center gap-1 overflow-x-auto pb-0.5 sm:flex-1 sm:gap-1.5 sm:px-4 sm:pb-0">
				<a
					href="/dashboard"
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/dashboard'
					)
						? 'bg-neutral-900 text-white'
						: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
				>
					Dashboard
				</a>
				<a
					href="/products"
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/products'
					)
						? 'bg-neutral-900 text-white'
						: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
				>
					Products
				</a>
				<a
					href="/stock/in"
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/in'
					)
						? 'bg-emerald-700 text-white'
						: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
				>
					Stock In
				</a>
				<a
					href="/stock/out"
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/out'
					)
						? 'bg-red-700 text-white'
						: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
				>
					Stock Out
				</a>
				<a
					href="/stock/history"
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/stock/history'
					)
						? 'bg-neutral-900 text-white'
						: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
				>
					History
				</a>
				<a
					href="/reports"
					class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
						'/reports'
					)
						? 'bg-neutral-900 text-white'
						: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
				>
					Reports
				</a>
				{#if data.isAdmin}
					<a
						href="/settings"
						class="inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors {pathname.startsWith(
							'/settings'
						)
							? 'bg-neutral-900 text-white'
							: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}"
					>
						Settings
					</a>
				{/if}
			</nav>

			<div class="hidden items-center gap-2 text-xs text-neutral-500 sm:flex">
				<span class="max-w-[140px] truncate">{data.userEmail}</span>
				<span
					class="rounded-full px-2 py-0.5 font-medium uppercase {data.isAdmin
						? 'bg-neutral-900 text-white'
						: 'bg-neutral-200 text-neutral-700'}"
				>
					{data.role}
				</span>
				<form method="POST" action="/logout">
					<button
						type="submit"
						class="min-h-[36px] rounded-lg border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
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
