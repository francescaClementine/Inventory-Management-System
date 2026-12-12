<script lang="ts">
	import { enhance } from '$app/forms';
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
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">Categories</h1>
			<p class="text-sm text-ink-muted">Manage product categories.</p>
		</div>
		<a
			href="/products"
			class="inline-flex min-h-[40px] items-center rounded-lg border border-border-input bg-surface px-3 py-1.5 text-sm font-medium text-navy hover:bg-cream-dark"
		>
			← Back to products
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
		class="rounded-xl border border-border-warm bg-surface p-4 shadow-xs"
	>
		<label for="new-category" class="mb-1.5 block text-sm font-medium text-ink">
			Add category
		</label>
		<div class="flex flex-col gap-2 sm:flex-row">
			<input
				id="new-category"
				name="name"
				type="text"
				required
				value={form?.createName ?? ''}
				placeholder="e.g. Fasteners, Plumbing, Electrical"
				class="min-h-[44px] flex-1 rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			/>
			<button
				type="submit"
				disabled={creating}
				class="min-h-[44px] rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover disabled:opacity-60"
			>
				{creating ? 'Adding...' : 'Add category'}
			</button>
		</div>
		{#if form?.createError}
			<p class="mt-2 text-xs text-terracotta-ink">{form.createError}</p>
		{/if}
	</form>

	{#if form?.actionError}
		<div class="rounded-lg border border-terracotta/40 bg-terracotta-tint px-3.5 py-2.5 text-sm text-terracotta-ink">
			{form.actionError}
		</div>
	{/if}

	{#if data.categories.length === 0}
		<div class="rounded-xl border border-dashed border-border-input bg-surface p-8 text-center">
			<p class="text-base font-medium text-ink">No categories yet</p>
			<p class="mt-1 text-sm text-ink-muted">
				Add at least one category above before creating products.
			</p>
		</div>
	{:else}
		<ul class="divide-y divide-border-warm rounded-xl border border-border-warm bg-surface shadow-xs">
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
								class="min-h-[44px] flex-1 rounded-lg border border-border-input bg-surface px-3 py-1.5 text-sm text-ink focus:border-navy focus:outline-none"
							/>
							<div class="flex gap-2">
								<button
									type="submit"
									disabled={savingId === category.id}
									class="min-h-[44px] rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-surface hover:bg-navy-hover disabled:opacity-60"
								>
									{savingId === category.id ? 'Saving...' : 'Save'}
								</button>
								<button
									type="button"
									onclick={cancelEdit}
									class="min-h-[44px] rounded-lg border border-border-input bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-cream-dark"
								>
									Cancel
								</button>
							</div>
						</form>
					{:else}
						<div>
							<p class="font-medium text-ink">{category.name}</p>
							<p class="text-xs text-ink-muted tabular-nums">
								{category.productCount} {category.productCount === 1 ? 'product' : 'products'}
							</p>
						</div>

						<div class="flex items-center gap-2">
							<button
								type="button"
								onclick={() => startEdit(category)}
								class="min-h-[44px] rounded-lg border border-border-input bg-surface px-3.5 py-2 text-xs font-medium text-navy hover:bg-cream-dark"
							>
								Rename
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
										? 'Cannot delete category while products use it'
										: 'Delete category'}
									class="min-h-[44px] rounded-lg border border-terracotta/40 bg-surface px-3.5 py-2 text-xs font-medium text-terracotta-ink hover:bg-terracotta-tint disabled:cursor-not-allowed disabled:opacity-40"
								>
									{deletingId === category.id ? 'Deleting...' : 'Delete'}
								</button>
							</form>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>
