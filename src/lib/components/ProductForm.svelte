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
	class="space-y-5 rounded-xl border border-neutral-200 bg-white p-4 shadow-xs sm:p-6"
>
	{#if form?.error}
		<div class="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
			{form.error}
		</div>
	{/if}

	{#if mode === 'edit' && initial.current_stock !== undefined}
		<div
			class="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm"
		>
			<span class="text-neutral-600">Current stock (managed via stock movements)</span>
			<span class="font-semibold text-neutral-900">
				{initial.current_stock} {initial.unit}
			</span>
		</div>
	{/if}

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="name" class="mb-1.5 block text-sm font-medium text-neutral-800">
				Name <span class="text-red-600">*</span>
			</label>
			<input
				id="name"
				name="name"
				type="text"
				required
				value={values.name}
				placeholder="e.g. Olive Oil Extra Virgin 5L"
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			{#if errors.name}
				<p class="mt-1 text-xs text-red-600">{errors.name}</p>
			{/if}
		</div>

		<div>
			<label for="sku" class="mb-1.5 block text-sm font-medium text-neutral-800">
				SKU <span class="text-red-600">*</span>
			</label>
			<input
				id="sku"
				name="sku"
				type="text"
				required
				value={values.sku}
				placeholder="e.g. OIL-EV-5L"
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			{#if errors.sku}
				<p class="mt-1 text-xs text-red-600">{errors.sku}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<div class="mb-1.5 flex items-center justify-between">
				<label for="category_id" class="block text-sm font-medium text-neutral-800">
					Category <span class="text-red-600">*</span>
				</label>
				<a href="/settings/categories" class="text-xs text-neutral-600 underline hover:text-neutral-900">
					Manage categories
				</a>
			</div>
			<select
				id="category_id"
				name="category_id"
				required
				value={values.category_id}
				disabled={categories.length === 0}
				class="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none disabled:bg-neutral-100"
			>
				<option value="">
					{categories.length === 0 ? 'No categories yet — create one first' : 'Select category'}
				</option>
				{#each categories as cat (cat.id)}
					<option value={cat.id}>{cat.name}</option>
				{/each}
			</select>
			{#if errors.category_id}
				<p class="mt-1 text-xs text-red-600">{errors.category_id}</p>
			{/if}
		</div>

		<div>
			<label for="unit" class="mb-1.5 block text-sm font-medium text-neutral-800">
				Unit <span class="text-red-600">*</span>
			</label>
			<select
				id="unit"
				name="unit"
				required
				value={values.unit}
				class="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			>
				{#each PRODUCT_UNITS as u (u)}
					<option value={u}>{u}</option>
				{/each}
			</select>
			{#if errors.unit}
				<p class="mt-1 text-xs text-red-600">{errors.unit}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div>
			<label for="cost_price" class="mb-1.5 block text-sm font-medium text-neutral-800">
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
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			{#if errors.cost_price}
				<p class="mt-1 text-xs text-red-600">{errors.cost_price}</p>
			{/if}
		</div>

		<div>
			<label for="selling_price" class="mb-1.5 block text-sm font-medium text-neutral-800">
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
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			{#if errors.selling_price}
				<p class="mt-1 text-xs text-red-600">{errors.selling_price}</p>
			{/if}
		</div>

		<div>
			<label for="low_stock_threshold" class="mb-1.5 block text-sm font-medium text-neutral-800">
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
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			{#if errors.low_stock_threshold}
				<p class="mt-1 text-xs text-red-600">{errors.low_stock_threshold}</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="supplier" class="mb-1.5 block text-sm font-medium text-neutral-800">
				Supplier <span class="text-xs font-normal text-neutral-500">(optional)</span>
			</label>
			<input
				id="supplier"
				name="supplier"
				type="text"
				value={values.supplier}
				placeholder="e.g. Metro Foodservice"
				class="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
			/>
			{#if errors.supplier}
				<p class="mt-1 text-xs text-red-600">{errors.supplier}</p>
			{/if}
		</div>

		<div>
			<label for="image" class="mb-1.5 block text-sm font-medium text-neutral-800">
				Product image <span class="text-xs font-normal text-neutral-500">(optional, max 5 MB)</span>
			</label>
			<input
				id="image"
				name="image"
				type="file"
				accept="image/*"
				disabled={removeImage}
				class="block w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-700 file:mr-3 file:rounded-md file:border-0 file:bg-neutral-100 file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-neutral-800 hover:file:bg-neutral-200 disabled:opacity-50"
			/>
			{#if errors.image}
				<p class="mt-1 text-xs text-red-600">{errors.image}</p>
			{/if}
		</div>
	</div>

	{#if mode === 'edit' && initial.image_url}
		<div class="flex items-center gap-4 rounded-lg border border-neutral-200 p-3">
			<img
				src={initial.image_url}
				alt={values.name}
				class="h-14 w-14 rounded-md border border-neutral-200 object-cover"
			/>
			<label class="flex items-center gap-2 text-sm text-neutral-700">
				<input
					type="checkbox"
					name="remove_image"
					bind:checked={removeImage}
					class="h-4 w-4 rounded border-neutral-300"
				/>
				Remove current image
			</label>
		</div>
	{/if}

	<div
		class="sticky bottom-2 z-20 flex flex-col-reverse gap-2 rounded-xl border border-neutral-200 bg-white/95 p-3 shadow-md backdrop-blur sm:static sm:flex-row sm:justify-end sm:rounded-none sm:border-0 sm:border-t sm:border-neutral-100 sm:bg-transparent sm:p-0 sm:pt-4 sm:shadow-none"
	>
		<a
			href="/products"
			class="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
		>
			Cancel
		</a>
		<button
			type="submit"
			disabled={submitting || categories.length === 0}
			class="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
		>
			{#if submitting}
				{mode === 'create' ? 'Creating...' : 'Saving...'}
			{:else}
				{mode === 'create' ? 'Create product' : 'Save changes'}
			{/if}
		</button>
	</div>
</form>
