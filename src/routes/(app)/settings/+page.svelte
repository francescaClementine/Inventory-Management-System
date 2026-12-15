<script lang="ts">
	import { tr } from '#lib/locale.svelte';
</script>

<div class="mx-auto max-w-2xl space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('settingsTitle')}</h1>
		<p class="text-sm font-medium text-ink-muted">{tr('settingsSub')}</p>
	</div>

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
</div>
