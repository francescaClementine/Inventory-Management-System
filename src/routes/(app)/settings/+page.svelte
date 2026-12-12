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
		<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Settings</h1>
		<p class="text-sm text-neutral-500">Admin configuration and demo management.</p>
	</div>

	{#if errorMessage}
		<div class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
			{errorMessage}
		</div>
	{/if}

	<section class="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-semibold text-neutral-900">Product categories</h2>
				<p class="text-sm text-neutral-500">Add, rename, or remove hardware categories.</p>
			</div>
			<a
				href="/settings/categories"
				class="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
			>
				Manage categories
			</a>
		</div>
	</section>

	<section class="rounded-2xl border border-red-200 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-semibold text-neutral-900">Reset demo data</h2>
				<p class="mt-0.5 text-sm text-neutral-600">
					Wipes current products, categories, and movements and restores the 48-item hardware shop
					dataset with 2 months of movement history and low-stock alerts.
				</p>
			</div>
			<button
				type="button"
				disabled={resetting}
				onclick={() => (dialogOpen = true)}
				class="min-h-[44px] shrink-0 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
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
