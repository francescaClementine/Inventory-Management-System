<script lang="ts">
	import { enhance } from '$app/forms';
	import { PRODUCT_UNITS } from '#lib/schemas/product';
	import type { CategoryItem } from '#lib/server/products';

	interface ProductFormInitial {
		name: string;
		sku: string;
		category_id: string;
		unit: string;
		cost_price: number | string;
		selling_price: number | string;
		low_stock_threshold: number | string;
		supplier: string | null;
		image_url?: string | null;
		current_stock?: number;
	}

	interface FormResult {
		error?: string;
		fieldErrors?: Record<string, string>;
		values?: Partial<ProductFormInitial>;
	}

	let {
		mode,
		categories,
		initial,
		form
	}: {
		mode: 'create' | 'edit';
		categories: CategoryItem[];
		initial: ProductFormInitial;
		form?: FormResult | null;
	} = $props();

	let submitting = $state(false);
	let removeImage = $state(false);

	const values = $derived({
		name: form?.values?.name ?? initial.name,
		sku: form?.values?.sku ?? initial.sku,
		category_id: form?.values?.category_id ?? initial.category_id,
		unit: form?.values?.unit ?? initial.unit,
		cost_price: form?.values?.cost_price ?? initial.cost_price,
		selling_price: form?.values?.selling_price ?? initial.selling_price,
		low_stock_threshold: form?.values?.low_stock_threshold ?? initial.low_stock_threshold,
		supplier: form?.values?.supplier ?? initial.supplier ?? ''
	});

	const errors = $derived(form?.fieldErrors ?? {});
</script>

<form
	method="POST"
	enctype="multipart/form-data"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			submitting = false;
			await update();
		};
	}}
	class="space-y-5 rounded-xl border border-border-warm bg-surface p-4 shadow-xs sm:p-6"
>
	{#if form?.error}
		<div class="rounded-lg border border-terracotta/40 bg-terracotta-tint px-3.5 py-2.5 text-sm text-terracotta-ink">
			{form.error}
		</div>
	{/if}

	{#if mode === 'edit' && initial.current_stock !== undefined}
		<div
			class="flex items-center justify-between rounded-lg border border-steel/30 bg-steel-tint px-3.5 py-2.5 text-sm"
		>
			<span class="text-steel-ink">Current stock (managed via stock movements)</span>
			<span class="font-semibold text-ink tabular-nums">
				{initial.current_stock} {initial.unit}
			</span>
		</div>
	{/if}

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="name" class="mb-1.5 block text-sm font-medium text-ink">
				Name <span class="text-terracotta">*</span>
			</label>
			<input
				id="name"
				name="name"
				type="text"
				required
				value={values.name}
				placeholder="e.g. Brass Padlock 50mm"
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			/>
			{#if errors.name}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.name}</p>
			{/if}
		</div>

		<div>
			<label for="sku" class="mb-1.5 block text-sm font-medium text-ink">
				SKU <span class="text-terracotta">*</span>
			</label>
			<input
				id="sku"
				name="sku"
				type="text"
				required
				value={values.sku}
				placeholder="e.g. HTL-PAD50"
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-navy focus:outline-none"
			/>
			{#if errors.sku}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.sku}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<div class="mb-1.5 flex items-center justify-between">
				<label for="category_id" class="block text-sm font-medium text-ink">
					Category <span class="text-terracotta">*</span>
				</label>
				<a href="/settings/categories" class="text-xs font-medium text-navy underline hover:text-navy-hover">
					Manage categories
				</a>
			</div>
			<select
				id="category_id"
				name="category_id"
				required
				value={values.category_id}
				disabled={categories.length === 0}
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none disabled:bg-cream-dark"
			>
				<option value="">
					{categories.length === 0 ? 'No categories yet — create one first' : 'Select category'}
				</option>
				{#each categories as cat (cat.id)}
					<option value={cat.id}>{cat.name}</option>
				{/each}
			</select>
			{#if errors.category_id}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.category_id}</p>
			{/if}
		</div>

		<div>
			<label for="unit" class="mb-1.5 block text-sm font-medium text-ink">
				Unit <span class="text-terracotta">*</span>
			</label>
			<select
				id="unit"
				name="unit"
				required
				value={values.unit}
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			>
				{#each PRODUCT_UNITS as u (u)}
					<option value={u}>{u}</option>
				{/each}
			</select>
			{#if errors.unit}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.unit}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div>
			<label for="cost_price" class="mb-1.5 block text-sm font-medium text-ink">
				Cost price
			</label>
			<input
				id="cost_price"
				name="cost_price"
				type="number"
				step="0.01"
				min="0"
				required
				value={values.cost_price}
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink tabular-nums focus:border-navy focus:outline-none"
			/>
			{#if errors.cost_price}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.cost_price}</p>
			{/if}
		</div>

		<div>
			<label for="selling_price" class="mb-1.5 block text-sm font-medium text-ink">
				Selling price
			</label>
			<input
				id="selling_price"
				name="selling_price"
				type="number"
				step="0.01"
				min="0"
				required
				value={values.selling_price}
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink tabular-nums focus:border-navy focus:outline-none"
			/>
			{#if errors.selling_price}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.selling_price}</p>
			{/if}
		</div>

		<div>
			<label for="low_stock_threshold" class="mb-1.5 block text-sm font-medium text-ink">
				Low-stock threshold
			</label>
			<input
				id="low_stock_threshold"
				name="low_stock_threshold"
				type="number"
				step="any"
				min="0"
				required
				value={values.low_stock_threshold}
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink tabular-nums focus:border-navy focus:outline-none"
			/>
			{#if errors.low_stock_threshold}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.low_stock_threshold}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="supplier" class="mb-1.5 block text-sm font-medium text-ink">
				Supplier <span class="text-xs font-normal text-ink-muted">(optional)</span>
			</label>
			<input
				id="supplier"
				name="supplier"
				type="text"
				value={values.supplier}
				placeholder="e.g. Bharat Fasteners"
				class="min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink focus:border-navy focus:outline-none"
			/>
			{#if errors.supplier}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.supplier}</p>
			{/if}
		</div>

		<div>
			<label for="image" class="mb-1.5 block text-sm font-medium text-ink">
				Product image <span class="text-xs font-normal text-ink-muted">(optional, max 5 MB)</span>
			</label>
			<input
				id="image"
				name="image"
				type="file"
				accept="image/*"
				disabled={removeImage}
				class="block min-h-[44px] w-full rounded-lg border border-border-input bg-surface px-3 py-2 text-sm text-ink-muted file:mr-3 file:rounded-md file:border-0 file:bg-cream-dark file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-ink hover:file:bg-border-warm disabled:opacity-50"
			/>
			{#if errors.image}
				<p class="mt-1 text-xs text-terracotta-ink">{errors.image}</p>
			{/if}
		</div>
	</div>

	{#if mode === 'edit' && initial.image_url}
		<div class="flex items-center gap-4 rounded-lg border border-border-warm bg-cream/60 p-3">
			<img
				src={initial.image_url}
				alt={values.name}
				class="h-14 w-14 rounded-md border border-border-warm object-cover"
			/>
			<label class="flex items-center gap-2 text-sm text-ink">
				<input
					type="checkbox"
					name="remove_image"
					bind:checked={removeImage}
					class="h-4 w-4 rounded border-border-input accent-navy"
				/>
				Remove current image
			</label>
		</div>
	{/if}

	<div
		class="sticky bottom-2 z-20 flex flex-col-reverse gap-2 rounded-xl border border-border-warm bg-surface/95 p-3 shadow-md backdrop-blur sm:static sm:flex-row sm:justify-end sm:rounded-none sm:border-0 sm:border-t sm:border-border-warm sm:bg-transparent sm:p-0 sm:pt-4 sm:shadow-none"
	>
		<a
			href="/products"
			class="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-input bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-cream-dark"
		>
			Cancel
		</a>
		<button
			type="submit"
			disabled={submitting || categories.length === 0}
			class="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-surface hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-60"
		>
			{#if submitting}
				{mode === 'create' ? 'Creating...' : 'Saving...'}
			{:else}
				{mode === 'create' ? 'Create product' : 'Save changes'}
			{/if}
		</button>
	</div>
</form>
