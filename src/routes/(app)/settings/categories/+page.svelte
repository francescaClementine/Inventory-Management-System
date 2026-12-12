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
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Categories</h1>
			<p class="text-sm text-neutral-500">Manage product categories.</p>
		</div>
		<a href="/products" class="text-sm font-medium text-neutral-600 hover:text-neutral-900">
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
		class="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs"
	>
		<label for="new-category" class="mb-1.5 block text-sm font-medium text-neutral-800">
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
				class="min-h-[44px] flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			<button
				type="submit"
				disabled={creating}
				class="min-h-[44px] rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
			>
				{creating ? 'Adding...' : 'Add category'}
			</button>
		</div>
		{#if form?.createError}
			<p class="mt-2 text-xs text-red-600">{form.createError}</p>
		{/if}
	</form>

	{#if form?.actionError}
		<div class="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
			{form.actionError}
		</div>
	{/if}

	{#if data.categories.length === 0}
		<div class="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center">
			<p class="text-base font-medium text-neutral-900">No categories yet</p>
			<p class="mt-1 text-sm text-neutral-500">
				Add at least one category above before creating products.
			</p>
		</div>
	{:else}
		<ul class="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white shadow-xs">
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
								class="min-h-[44px] flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
							/>
							<div class="flex gap-2">
								<button
									type="submit"
									disabled={savingId === category.id}
									class="min-h-[44px] rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
								>
									{savingId === category.id ? 'Saving...' : 'Save'}
								</button>
								<button
									type="button"
									onclick={cancelEdit}
									class="min-h-[44px] rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
								>
									Cancel
								</button>
							</div>
						</form>
					{:else}
						<div>
							<p class="font-medium text-neutral-900">{category.name}</p>
							<p class="text-xs text-neutral-500">
								{category.productCount} {category.productCount === 1 ? 'product' : 'products'}
							</p>
						</div>

						<div class="flex items-center gap-2">
							<button
								type="button"
								onclick={() => startEdit(category)}
								class="min-h-[44px] rounded-lg border border-neutral-300 px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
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
									class="min-h-[44px] rounded-lg border border-red-200 px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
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
