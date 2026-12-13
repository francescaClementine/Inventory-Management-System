<script lang="ts">
	import { enhance } from '$app/forms';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import { formatCategoryName, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { CategoryWithCount } from './+page.server';

	let {
		data,
		form
	}: {
		data: { categories: CategoryWithCount[] };
		form?: {
			createError?: string;
			createName?: string;
			actionError?: string;
			editingId?: string;
			success?: boolean;
		} | null;
	} = $props();

	let creating = $state(false);
	let editingId = $state<string | null>(null);
	let editingName = $state('');
	let savingId = $state<string | null>(null);
	let deletingId = $state<string | null>(null);

	function startEdit(category: CategoryWithCount) {
		editingId = category.id;
		editingName = category.name;
	}

	function cancelEdit() {
		editingId = null;
		editingName = '';
	}
</script>

<div class="mx-auto max-w-2xl space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('categoriesTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('categoriesSub')}</p>
		</div>
		<a
			href="/products"
			class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
		>
			{tr('backToItems')}
		</a>
	</div>

	<form
		method="POST"
		action="?/create"
		use:enhance={() => {
			creating = true;
			return async ({ update }) => {
				creating = false;
				await update();
			};
		}}
		class="rounded-2xl border border-border-warm bg-surface p-4 shadow-xs"
	>
		<label for="new-category" class="mb-2 block text-sm font-bold text-ink">
			{tr('addCategoryLabel')}
		</label>
		<div class="flex flex-col gap-2.5 sm:flex-row">
			<input
				id="new-category"
				name="name"
				type="text"
				required
				value={form?.createName ?? ''}
				placeholder={tr('addCategoryPlaceholder')}
				class="min-h-[48px] flex-1 rounded-xl border-2 border-border-input bg-surface px-3.5 py-2 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
			/>
			<button
				type="submit"
				disabled={creating}
				class="min-h-[48px] rounded-xl bg-navy px-5 py-2 text-sm font-bold text-surface hover:bg-navy-hover disabled:opacity-60"
			>
				{creating ? tr('addingCategory') : tr('addCategoryBtn')}
			</button>
		</div>
		{#if form?.createError}
			<p class="mt-2 text-xs font-semibold text-terracotta-ink">
				{friendlyError(form.createError, localeState.current)}
			</p>
		{/if}
	</form>

	{#if form?.actionError}
		<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink">
			{friendlyError(form.actionError, localeState.current)}
		</div>
	{/if}

	{#if data.categories.length === 0}
		<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-bold text-ink">{tr('noCategoriesTitle')}</p>
			<p class="mt-1 text-sm text-ink-muted">{tr('noCategoriesSub')}</p>
		</div>
	{:else}
		<ul class="divide-y divide-border-warm rounded-2xl border border-border-warm bg-surface shadow-xs">
			{#each data.categories as category (category.id)}
				<li class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
					{#if editingId === category.id}
						<form
							method="POST"
							action="?/rename"
							class="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center"
							use:enhance={() => {
								savingId = category.id;
								return async ({ result, update }) => {
									savingId = null;
									if (result.type === 'success') {
										cancelEdit();
									}
									await update();
								};
							}}
						>
							<input type="hidden" name="id" value={category.id} />
							<input
								name="name"
								type="text"
								required
								bind:value={editingName}
								class="min-h-[48px] flex-1 rounded-xl border-2 border-border-input bg-surface px-3.5 py-2 text-sm text-ink focus:border-navy focus:outline-none"
							/>
							<div class="flex gap-2">
								<button
									type="submit"
									disabled={savingId === category.id}
									class="min-h-[48px] rounded-xl bg-navy px-4 py-2 text-xs font-bold text-surface hover:bg-navy-hover disabled:opacity-60"
								>
									{savingId === category.id ? tr('saving') : tr('save')}
								</button>
								<button
									type="button"
									onclick={cancelEdit}
									class="min-h-[48px] rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-xs font-bold text-ink hover:bg-cream-dark"
								>
									{tr('cancel')}
								</button>
							</div>
						</form>
					{:else}
						<div class="flex items-center gap-3">
							<span
								class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-navy ring-1 ring-border-warm"
							>
								<CategoryIcon category={category.name} class="h-5 w-5" />
							</span>
							<div>
								<p class="font-bold text-ink">{formatCategoryName(category.name, localeState.current)}</p>
								{#if localeState.current === 'ml' && formatCategoryName(category.name, 'ml') !== category.name}
									<p class="text-xs font-medium text-ink-muted">
										{category.name} · {category.productCount} {category.productCount === 1 ? tr('itemSingular') : tr('itemPlural')}
									</p>
								{:else}
									<p class="text-xs font-medium text-ink-muted tabular-nums">
										{category.productCount} {category.productCount === 1 ? tr('itemSingular') : tr('itemPlural')}
									</p>
								{/if}
							</div>
						</div>

						<div class="flex items-center gap-2">
							<button
								type="button"
								onclick={() => startEdit(category)}
								class="min-h-[48px] rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-xs font-bold text-navy hover:bg-cream-dark"
							>
								{tr('rename')}
							</button>

							<form
								method="POST"
								action="?/delete"
								use:enhance={() => {
									deletingId = category.id;
									return async ({ update }) => {
										deletingId = null;
										await update();
									};
								}}
							>
								<input type="hidden" name="id" value={category.id} />
								<button
									type="submit"
									disabled={deletingId === category.id || category.productCount > 0}
									title={category.productCount > 0
										? tr('cannotDeleteUsedCategory')
										: tr('deleteBtn')}
									class="min-h-[48px] rounded-xl border-2 border-terracotta/50 bg-surface px-4 py-2 text-xs font-bold text-terracotta-ink hover:bg-terracotta-tint disabled:cursor-not-allowed disabled:opacity-40"
								>
									{deletingId === category.id ? tr('deleting') : tr('deleteBtn')}
								</button>
							</form>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
