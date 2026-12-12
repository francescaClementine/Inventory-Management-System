<script lang="ts">
	import ConfirmDialog from '#lib/components/ConfirmDialog.svelte';
	import Toast from '#lib/components/Toast.svelte';

	let dialogOpen = $state(false);
	let resetting = $state(false);
	let errorMessage = $state('');
	let toastMessage = $state('');

	async function handleResetDemo() {
		resetting = true;
		errorMessage = '';

		try {
			const res = await fetch('/api/admin/reset-demo', {
				method: 'POST'
			});
			const data = (await res.json()) as {
				ok?: boolean;
				error?: string;
				summary?: { products: number; movements: number; lowStockCount: number };
			};

			if (!res.ok || !data.ok) {
				errorMessage = data.error ?? 'Failed to reset demo data.';
			} else {
				const s = data.summary;
				toastMessage = s
					? `Demo reset: ${s.products} products, ${s.movements} movements, ${s.lowStockCount} low-stock alerts.`
					: 'Demo data reset complete.';
			}
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Network error resetting demo data.';
		} finally {
			resetting = false;
			dialogOpen = false;
		}
	}
</script>

<div class="mx-auto max-w-2xl space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-navy">Settings</h1>
		<p class="text-sm text-ink-muted">Admin configuration and demo management.</p>
	</div>

	{#if errorMessage}
		<div class="rounded-xl border border-terracotta/40 bg-terracotta-tint px-4 py-3 text-sm text-terracotta-ink">
			{errorMessage}
		</div>
	{/if}

	<section class="rounded-2xl border border-border-warm bg-surface p-5 shadow-xs">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-semibold text-navy">Product categories</h2>
				<p class="text-sm text-ink-muted">Add, rename, or remove hardware categories.</p>
			</div>
			<a
				href="/settings/categories"
				class="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border-input bg-surface px-4 py-2 text-sm font-medium text-navy hover:bg-cream-dark"
			>
				Manage categories
			</a>
		</div>
	</section>

	<section class="rounded-2xl border border-terracotta/40 bg-surface p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-semibold text-ink">Reset demo data</h2>
				<p class="mt-0.5 text-sm text-ink-muted">
					Wipes current products, categories, and movements and restores the 48-item hardware shop
					dataset with 2 months of movement history and low-stock alerts.
				</p>
			</div>
			<button
				type="button"
				disabled={resetting}
				onclick={() => (dialogOpen = true)}
				class="min-h-[44px] shrink-0 rounded-xl bg-terracotta px-4 py-2.5 text-sm font-semibold text-surface hover:bg-terracotta-hover disabled:opacity-60"
			>
				{resetting ? 'Resetting...' : 'Reset demo data'}
			</button>
		</div>
	</section>
</div>

<ConfirmDialog
	bind:open={dialogOpen}
	title="Reset all demo data?"
	description="This will replace all existing categories, products, and stock movements with the fresh hardware demo dataset. Demo logins will remain active."
	confirmLabel="Reset demo data"
	pending={resetting}
	onConfirm={handleResetDemo}
/>

<Toast bind:message={toastMessage} />
