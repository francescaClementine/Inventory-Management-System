<script lang="ts">
	import ConfirmDialog from '#lib/components/ConfirmDialog.svelte';
	import LanguageToggle from '#lib/components/LanguageToggle.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';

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
				summary?: { items: number; movements: number; lowStockCount: number };
			};

			if (!res.ok || !data.ok) {
				errorMessage = data.error ?? 'Failed to reset demo data.';
			} else {
				const s = data.summary;
				toastMessage = s
					? `${s.items} ${tr('itemPlural')}, ${s.movements} ${tr('entryPlural')}, ${s.lowStockCount} ${tr('lowStockItems')}.`
					: tr('resetDemoTitle');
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
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('settingsTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('settingsSub')}</p>
		</div>
		<LanguageToggle variant="light" />
	</div>

	{#if errorMessage}
		<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink">
			{friendlyError(errorMessage, localeState.current)}
		</div>
	{/if}

	<section class="rounded-2xl border border-border-warm bg-surface p-5 shadow-xs">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-bold text-navy">{tr('itemCategoriesTitle')}</h2>
				<p class="text-sm text-ink-muted">{tr('itemCategoriesSub')}</p>
			</div>
			<a
				href="/settings/categories"
				class="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-bold text-navy hover:bg-cream-dark"
			>
				{tr('manageCategories')}
			</a>
		</div>
	</section>

	<section class="rounded-2xl border-2 border-terracotta/45 bg-surface p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-bold text-ink">{tr('resetDemoTitle')}</h2>
				<p class="mt-0.5 text-sm text-ink-muted">{tr('resetDemoDesc')}</p>
			</div>
			<button
				type="button"
				disabled={resetting}
				onclick={() => (dialogOpen = true)}
				class="min-h-[48px] shrink-0 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-surface hover:bg-terracotta-hover disabled:opacity-60"
			>
				{resetting ? tr('resettingDemo') : tr('resetDemoBtn')}
			</button>
		</div>
	</section>
</div>

<ConfirmDialog
	bind:open={dialogOpen}
	title={tr('resetConfirmTitle')}
	description={tr('resetConfirmDesc')}
	confirmLabel={tr('resetDemoBtn')}
	pending={resetting}
	onConfirm={handleResetDemo}
/>

<Toast bind:message={toastMessage} />
