<script lang="ts">
	import ProductForm from '#lib/components/ProductForm.svelte';
	import { tr } from '#lib/locale.svelte';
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
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('addItemHeading')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('addItemSub')}</p>
		</div>
		<a
			href="/products"
			class="inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-semibold text-navy hover:bg-cream-dark"
		>
			{tr('backToItems')}
		</a>
	</div>

	<ProductForm
		mode="create"
		categories={data.categories}
		initial={{
			name: '',
			category_id: data.categories[0]?.id ?? '',
			unit: 'kg',
			cost_price: '',
			low_stock_threshold: '',
			supplier: ''
		}}
		{form}
	/>
</div>
