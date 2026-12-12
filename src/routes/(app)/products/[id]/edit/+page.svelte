<script lang="ts">
	import ProductForm from '#lib/components/ProductForm.svelte';
	import type { CategoryItem, ProductRecord } from '#lib/server/products';

	let {
		data,
		form
	}: {
		data: { product: ProductRecord; categories: CategoryItem[] };
		form?: Record<string, unknown> | null;
	} = $props();
</script>

<div class="mx-auto max-w-2xl space-y-4">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Edit product</h1>
			<p class="text-sm text-neutral-500">{data.product.name}</p>
		</div>
		<a href="/products" class="text-sm font-medium text-neutral-600 hover:text-neutral-900">
			← Back to products
		</a>
	</div>

	<ProductForm mode="edit" categories={data.categories} initial={data.product} {form} />
</div>
