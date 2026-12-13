<script lang="ts">
	import ProductForm from '#lib/components/ProductForm.svelte';
	import { tr } from '#lib/locale.svelte';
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
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('editItemHeading')}</h1>
			<p class="text-sm font-semibold text-ink-muted">{data.product.name}</p>
		</div>
		<a
			href="/products"
			class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
		>
			{tr('backToItems')}
		</a>
	</div>

	<ProductForm mode="edit" categories={data.categories} initial={data.product} {form} />
</div>
