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
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">Edit product</h1>
			<p class="text-sm text-ink-muted">{data.product.name}</p>
		</div>
		<a
			href="/products"
			class="inline-flex min-h-[40px] items-center rounded-lg border border-border-input bg-surface px-3 py-1.5 text-sm font-medium text-navy hover:bg-cream-dark"
		>
			← Back to products
		</a>
	</div>

	<ProductForm mode="edit" categories={data.categories} initial={data.product} {form} />
</div>
