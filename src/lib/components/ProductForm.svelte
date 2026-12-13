<script lang="ts">
	import { enhance } from '$app/forms';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import { PRODUCT_UNITS, type ProductUnit } from '#lib/schemas/product';
	import { formatCategoryName, formatUnit, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { CategoryItem } from '#lib/server/products';

	interface ProductFormInitial {
		name: string;
		category_id: string;
		unit: string;
		cost_price: number | string;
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
	let selectedCategoryId = $state('');
	let selectedUnit = $state<ProductUnit>('kg');
	let thresholdStr = $state('');

	$effect(() => {
		selectedCategoryId = String(form?.values?.category_id ?? initial.category_id ?? '');
		const rawUnit = String(form?.values?.unit ?? initial.unit ?? 'kg');
		selectedUnit = (PRODUCT_UNITS.includes(rawUnit as ProductUnit) ? rawUnit : 'kg') as ProductUnit;
		const rawThr = form?.values?.low_stock_threshold ?? initial.low_stock_threshold;
		thresholdStr =
			rawThr === undefined || rawThr === null || rawThr === '' ? '' : String(rawThr);
	});

	const nameVal = $derived(String(form?.values?.name ?? initial.name ?? ''));
	const costVal = $derived(form?.values?.cost_price ?? initial.cost_price ?? '');
	const supplierVal = $derived(String(form?.values?.supplier ?? initial.supplier ?? ''));
	const errors = $derived(form?.fieldErrors ?? {});

	function stepThreshold(delta: number) {
		const step = selectedUnit === 'g' || selectedUnit === 'ml' ? 50 : 1;
		const current = Number(thresholdStr || 0);
		const safeCur = Number.isFinite(current) ? current : 0;
		const next = Math.max(0, Math.round((safeCur + delta * step) * 1000) / 1000);
		thresholdStr = String(next);
	}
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
	class="space-y-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-xs sm:p-6"
>
	{#if form?.error}
		<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink">
			{friendlyError(form.error, localeState.current)}
		</div>
	{/if}

	{#if mode === 'edit' && initial.current_stock !== undefined}
		<div
			class="flex items-center justify-between gap-3 rounded-xl border border-steel/40 bg-steel-tint px-4 py-3 text-sm"
		>
			<span class="font-medium text-steel-ink">{tr('currentStockNote')}</span>
			<span class="shrink-0 font-bold text-ink tabular-nums">
				{initial.current_stock} {formatUnit(initial.unit, localeState.current)}
			</span>
		</div>
	{/if}

	<div>
		<label for="name" class="mb-2 block text-base font-semibold text-ink">
			{tr('itemNameLabel')} <span class="text-terracotta">*</span>
		</label>
		<input
			id="name"
			name="name"
			type="text"
			required
			value={nameVal}
			placeholder={tr('itemNamePlaceholder')}
			class="min-h-[52px] w-full rounded-xl border-2 border-border-input bg-surface px-4 py-3 text-base font-medium text-ink focus:border-navy focus:outline-none"
		/>
		{#if errors.name}
			<p class="mt-1.5 text-xs font-semibold text-terracotta-ink">
				{friendlyError(errors.name, localeState.current)}
			</p>
		{/if}
	</div>

	<div>
		<div class="mb-2 flex items-center justify-between gap-2">
			<span class="block text-base font-semibold text-ink">
				{tr('categoryLabel')} <span class="text-terracotta">*</span>
			</span>
			<a
				href="/settings/categories"
				class="inline-flex min-h-[48px] items-center rounded-lg px-2 text-sm font-semibold text-navy underline hover:text-navy-hover"
			>
				{tr('manageCategories')}
			</a>
		</div>
		<input type="hidden" name="category_id" value={selectedCategoryId} />
		{#if categories.length === 0}
			<div class="rounded-xl border border-dashed border-terracotta/50 bg-terracotta-tint p-4 text-sm text-terracotta-ink">
				<p class="font-semibold">{tr('noCategoriesBannerTitle')}</p>
				<p class="mt-0.5 text-xs">{tr('noCategoriesBannerBody')}</p>
			</div>
		{:else}
			<div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
				{#each categories as cat (cat.id)}
					<button
						type="button"
						onclick={() => (selectedCategoryId = cat.id)}
						class="flex min-h-[50px] items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition-colors {selectedCategoryId ===
						cat.id
							? 'border-navy bg-navy text-surface'
							: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
					>
						<CategoryIcon category={cat.name} class="h-4 w-4 shrink-0" />
						<span class="leading-tight">{formatCategoryName(cat.name, localeState.current)}</span>
					</button>
				{/each}
			</div>
		{/if}
		{#if errors.category_id}
			<p class="mt-1.5 text-xs font-semibold text-terracotta-ink">
				{friendlyError(errors.category_id, localeState.current)}
			</p>
		{/if}
	</div>

	<div>
		<span class="mb-2 block text-base font-semibold text-ink">
			{tr('unitLabel')} <span class="text-terracotta">*</span>
		</span>
		<input type="hidden" name="unit" value={selectedUnit} />
		<div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
			{#each PRODUCT_UNITS as u (u)}
				<button
					type="button"
					onclick={() => (selectedUnit = u)}
					class="min-h-[48px] rounded-xl border-2 px-3 py-2 text-sm font-semibold transition-colors {selectedUnit ===
					u
						? 'border-mustard bg-mustard text-ink'
						: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
				>
					{formatUnit(u, localeState.current, 'short')}
				</button>
			{/each}
		</div>
		{#if errors.unit}
			<p class="mt-1.5 text-xs font-semibold text-terracotta-ink">
				{friendlyError(errors.unit, localeState.current)}
			</p>
		{/if}
	</div>

	<div class="grid gap-5 sm:grid-cols-2">
		<div>
			<label for="low_stock_threshold" class="mb-2 block text-base font-semibold text-ink">
				{tr('lowStockAlertLabel')}
				<span class="text-xs font-normal text-ink-muted">{tr('optionalTag')}</span>
			</label>
			<div class="flex items-stretch gap-2">
				<button
					type="button"
					aria-label={tr('decreaseQty')}
					onclick={() => stepThreshold(-1)}
					class="inline-flex min-h-[52px] min-w-[52px] items-center justify-center rounded-xl border-2 border-border-input bg-cream text-ink hover:bg-cream-dark"
				>
					<Minus class="h-5 w-5" aria-hidden="true" />
				</button>
				<div class="relative flex-1">
					<input
						id="low_stock_threshold"
						name="low_stock_threshold"
						type="number"
						inputmode="decimal"
						step="any"
						min="0"
						bind:value={thresholdStr}
						placeholder="0"
						class="min-h-[52px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2.5 text-center text-lg font-bold text-ink tabular-nums focus:border-navy focus:outline-none"
					/>
				</div>
				<button
					type="button"
					aria-label={tr('increaseQty')}
					onclick={() => stepThreshold(1)}
					class="inline-flex min-h-[52px] min-w-[52px] items-center justify-center rounded-xl border-2 border-border-input bg-cream text-ink hover:bg-cream-dark"
				>
					<Plus class="h-5 w-5" aria-hidden="true" />
				</button>
				<span class="inline-flex min-h-[52px] items-center rounded-xl bg-cream px-3 text-sm font-bold text-ink">
					{formatUnit(selectedUnit, localeState.current)}
				</span>
			</div>
			<p class="mt-1.5 text-xs text-ink-muted">{tr('lowStockAlertHint')}</p>
			{#if errors.low_stock_threshold}
				<p class="mt-1 text-xs font-semibold text-terracotta-ink">
					{friendlyError(errors.low_stock_threshold, localeState.current)}
				</p>
			{/if}
		</div>

		<div>
			<label for="cost_price" class="mb-2 block text-base font-semibold text-ink">
				{tr('pricePaidLabel')}
				<span class="text-xs font-normal text-ink-muted">{tr('optionalTag')}</span>
			</label>
			<input
				id="cost_price"
				name="cost_price"
				type="number"
				inputmode="decimal"
				step="0.01"
				min="0"
				value={costVal}
				placeholder="0.00"
				class="min-h-[52px] w-full rounded-xl border-2 border-border-input bg-surface px-4 py-2.5 text-base font-semibold text-ink tabular-nums focus:border-navy focus:outline-none"
			/>
			<p class="mt-1.5 text-xs text-ink-muted">{tr('pricePaidHint')}</p>
			{#if errors.cost_price}
				<p class="mt-1 text-xs font-semibold text-terracotta-ink">
					{friendlyError(errors.cost_price, localeState.current)}
				</p>
			{/if}
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="supplier" class="mb-2 block text-sm font-semibold text-ink">
				{tr('supplierLabel')}
				<span class="text-xs font-normal text-ink-muted">{tr('optionalTag')}</span>
			</label>
			<input
				id="supplier"
				name="supplier"
				type="text"
				value={supplierVal}
				placeholder={tr('supplierPlaceholder')}
				class="min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink focus:border-navy focus:outline-none sm:text-sm"
			/>
			{#if errors.supplier}
				<p class="mt-1 text-xs font-semibold text-terracotta-ink">
					{friendlyError(errors.supplier, localeState.current)}
				</p>
			{/if}
		</div>

		<div>
			<label for="image" class="mb-2 block text-sm font-semibold text-ink">
				{tr('photoLabel')}
				<span class="text-xs font-normal text-ink-muted">{tr('photoHint')}</span>
			</label>
			<input
				id="image"
				name="image"
				type="file"
				accept="image/*"
				disabled={removeImage}
				class="block min-h-[48px] w-full rounded-xl border-2 border-border-input bg-surface px-3 py-2 text-sm text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-cream-dark file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink hover:file:bg-border-warm disabled:opacity-50"
			/>
			{#if errors.image}
				<p class="mt-1 text-xs font-semibold text-terracotta-ink">
					{friendlyError(errors.image, localeState.current)}
				</p>
			{/if}
		</div>
	</div>

	{#if mode === 'edit' && initial.image_url}
		<div class="flex items-center gap-4 rounded-xl border border-border-warm bg-cream/60 p-3">
			<img
				src={initial.image_url}
				alt={nameVal}
				class="h-14 w-14 rounded-lg border border-border-warm object-cover"
			/>
			<label class="flex min-h-[48px] cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
				<input
					type="checkbox"
					name="remove_image"
					bind:checked={removeImage}
					class="h-5 w-5 rounded border-border-input accent-navy"
				/>
				{tr('removePhoto')}
			</label>
		</div>
	{/if}

	<div
		class="sticky bottom-2 z-20 flex flex-col-reverse gap-2.5 rounded-xl border-2 border-border-warm bg-surface/95 p-3 shadow-md backdrop-blur sm:static sm:flex-row sm:justify-end sm:rounded-none sm:border-0 sm:border-t sm:border-border-warm sm:bg-transparent sm:p-0 sm:pt-4 sm:shadow-none"
	>
		<a
			href="/products"
			class="inline-flex min-h-[50px] items-center justify-center rounded-xl border-2 border-border-input bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream-dark"
		>
			{tr('cancel')}
		</a>
		<button
			type="submit"
			disabled={submitting || categories.length === 0}
			class="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-navy px-6 py-2.5 text-base font-semibold text-surface hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-60"
		>
			{#if submitting}
				{mode === 'create' ? tr('creatingItem') : tr('savingItem')}
			{:else}
				{mode === 'create' ? tr('createItemBtn') : tr('saveChangesBtn')}
			{/if}
		</button>
	</div>
</form>
