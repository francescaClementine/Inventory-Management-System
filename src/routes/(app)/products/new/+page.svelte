<script lang="ts">
	import ProductForm from '#lib/components/ProductForm.svelte';
	import type { CategoryItem } from '#lib/server/products';

	let {
		data,
		form
	}: {
		data: { categories: CategoryItem[] };
		form?: Record<string, unknown> | null;
	} = $props();
</script>

<div class="mx-auto max-w-2xl space-y-4">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Add product</h1>
			<p class="text-sm text-neutral-500">Create a new inventory item.</p>
		</div>
		<a href="/products" class="text-sm font-medium text-neutral-600 hover:text-neutral-900">
			← Back to products
		</a>
	</div>

	<ProductForm
		mode="create"
		categories={data.categories}
		initial={{
			name: '',
			sku: '',
			category_id: data.categories[0]?.id ?? '',
			unit: 'pcs',
			cost_price: '0.00',
			selling_price: '0.00',
			low_stock_threshold: '0',
			supplier: ''
		}}
		{form}
	/>
</div>
