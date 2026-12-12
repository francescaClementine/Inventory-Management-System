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
	<div class="flex items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">Add product</h1>
			<p class="text-sm text-ink-muted">Create a new inventory item.</p>
		</div>
		<a
			href="/products"
			class="inline-flex min-h-[40px] items-center rounded-lg border border-border-input bg-surface px-3 py-1.5 text-sm font-medium text-navy hover:bg-cream-dark"
		>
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
