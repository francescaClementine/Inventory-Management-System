<script lang="ts">
	import { enhance } from '$app/forms';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import CategoryIcon from '#lib/components/CategoryIcon.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { formatCategoryName, formatUnit, friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';
	import type { CategoryItem } from '#lib/server/products';
	import type { ActiveProductOption } from '#lib/server/stock';
	import type { ClosingAdjustmentItem } from './+page.server';

	let {
		data,
		form
	}: {
		data: {
			products: ActiveProductOption[];
			categories: CategoryItem[];
		};
		form?: {
			success?: boolean;
			error?: string;
			values?: Record<string, string>;
			adjustments?: ClosingAdjustmentItem[];
			failed?: Array<{ name: string; error: string }>;
		} | null;
	} = $props();

	let counts = $state<Record<string, string>>({});
	let selectedCategoryId = $state<string>('');
	let submitting = $state(false);
	let toastMessage = $state('');

	$effect(() => {
		if (form?.values) {
			counts = { ...form.values };
		}
	});

	const groupedCategories = $derived.by(() => {
		const groups: Array<{ id: string; name: string; items: ActiveProductOption[] }> = [];
		const byCat = new Map<string, ActiveProductOption[]>();

		for (const item of data.products) {
			const arr = byCat.get(item.category_id) ?? [];
			arr.push(item);
			byCat.set(item.category_id, arr);
		}

		for (const cat of data.categories) {
			const items = byCat.get(cat.id);
			if (items && items.length > 0) {
				groups.push({ id: cat.id, name: cat.name, items });
			}
		}

		return groups;
	});

	const visibleGroups = $derived(
		selectedCategoryId
			? groupedCategories.filter((g) => g.id === selectedCategoryId)
			: groupedCategories
	);

	function getDiff(item: ActiveProductOption): number | null {
		const raw = (counts[item.id] ?? '').trim();
		if (!raw) return null;
		const num = Number(raw);
		if (!Number.isFinite(num) || num < 0) return null;
		return Math.round((num - Number(item.current_stock)) * 1000) / 1000;
	}

	const pendingSummary = $derived.by(() => {
		let changed = 0;
		let missing = 0;
		let extra = 0;
		for (const item of data.products) {
			const d = getDiff(item);
			if (d === null || d === 0) continue;
			changed += 1;
			if (d < 0) missing += 1;
			else extra += 1;
		}
		return { changed, missing, extra };
	});

	function stepCount(item: ActiveProductOption, delta: number) {
		const step = item.unit === 'g' || item.unit === 'ml' ? 50 : 1;
		const raw = (counts[item.id] ?? '').trim();
		const base = raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : Number(item.current_stock);
		const next = Math.max(0, Math.round((base + delta * step) * 1000) / 1000);
		counts[item.id] = String(next);
	}

	function clearCount(itemId: string) {
		const copy = { ...counts };
		delete copy[itemId];
		counts = copy;
	}

	const savedMissing = $derived(
		(form?.adjustments ?? []).filter((a) => a.kind === 'missing')
	);
	const savedExtra = $derived(
		(form?.adjustments ?? []).filter((a) => a.kind === 'extra')
	);
</script>

<div class="mx-auto max-w-4xl space-y-5 pb-24 sm:pb-8">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('closingTitle')}</h1>
			<p class="text-sm font-medium text-ink-muted">{tr('closingSub')}</p>
		</div>
		<a
			href="/reports?tab=variance"
			class="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl border-2 border-border-input bg-surface px-4 py-2 text-sm font-bold text-navy hover:bg-cream-dark"
		>
			{tr('tabVariance')}
		</a>
	</div>

	{#if form?.error}
		<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink">
			{friendlyError(form.error, localeState.current)}
		</div>
	{/if}

	{#if form?.failed && form.failed.length > 0}
		<div class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm text-terracotta-ink">
			<p class="font-bold">{tr('closingPartialWarn')}</p>
			<ul class="mt-1 list-disc pl-5 text-xs">
				{#each form.failed as f (f.name)}
					<li>{f.name}: {friendlyError(f.error, localeState.current)}</li>
				{/each}
			</ul>
		</div>
	{/if}

	{#if form?.success && form.adjustments}
		<section class="rounded-2xl border-2 border-navy/25 bg-surface p-5 shadow-xs">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h2 class="text-base font-bold text-navy">{tr('closingSummaryTitle')}</h2>
				<div class="flex flex-wrap gap-2 text-xs font-bold">
					{#if savedMissing.length > 0}
						<span class="rounded-full bg-terracotta px-3 py-1 text-surface tabular-nums">
							{tr('closingMissing')}: {savedMissing.length}
						</span>
					{/if}
					{#if savedExtra.length > 0}
						<span class="rounded-full bg-sage px-3 py-1 text-surface tabular-nums">
							{tr('closingExtra')}: {savedExtra.length}
						</span>
					{/if}
				</div>
			</div>

			{#if form.adjustments.length === 0}
				<p class="mt-2 text-sm font-medium text-ink-muted">{tr('closingSummaryEmpty')}</p>
			{:else}
				<ul class="mt-3 divide-y divide-border-warm">
					{#each form.adjustments as adj (adj.id)}
						<li class="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
							<div>
								<p class="font-bold text-ink">{adj.name}</p>
								<p class="text-xs font-medium text-ink-muted tabular-nums">
									{tr('closingWasLabel')} {adj.previousStock} {formatUnit(adj.unit, localeState.current)} →
									{tr('closingCountedLabel')} {adj.countedStock} {formatUnit(adj.unit, localeState.current)}
								</p>
							</div>
							<span
								class="rounded-full px-3 py-1 text-xs font-bold tabular-nums {adj.kind === 'missing'
									? 'bg-terracotta-tint text-terracotta-ink'
									: 'bg-sage-tint text-sage-ink'}"
							>
								{adj.kind === 'missing' ? tr('closingMissing') : tr('closingExtra')}:
								{adj.diff > 0 ? `+${adj.diff}` : adj.diff} {formatUnit(adj.unit, localeState.current)}
							</span>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/if}

	{#if data.products.length === 0}
		<div class="rounded-2xl border-2 border-dashed border-border-input bg-surface p-10 text-center">
			<p class="text-base font-bold text-ink">{tr('noActiveItemsTitle')}</p>
			<p class="mt-1 text-sm text-ink-muted">{tr('noActiveItemsOutSub')}</p>
			<a
				href="/products"
				class="mt-4 inline-flex min-h-[48px] items-center rounded-xl border-2 border-border-input bg-surface px-5 py-2.5 text-sm font-semibold text-navy hover:bg-cream-dark"
			>
				{tr('goToItems')}
			</a>
		</div>
	{:else}
		<!-- Category quick filter pills -->
		<div class="flex gap-2 overflow-x-auto pb-1">
			<button
				type="button"
				onclick={() => (selectedCategoryId = '')}
				class="inline-flex min-h-[48px] shrink-0 items-center rounded-xl border-2 px-4 py-2 text-xs font-bold transition-colors {selectedCategoryId ===
				''
					? 'border-navy bg-navy text-surface'
					: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
			>
				{tr('allCategories')} ({data.products.length})
			</button>
			{#each groupedCategories as group (group.id)}
				<button
					type="button"
					onclick={() => (selectedCategoryId = group.id)}
					class="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-colors {selectedCategoryId ===
					group.id
						? 'border-navy bg-navy text-surface'
						: 'border-border-input bg-surface text-ink hover:bg-cream-dark'}"
				>
					<CategoryIcon category={group.name} class="h-4 w-4 shrink-0" />
					<span>{formatCategoryName(group.name, localeState.current)} ({group.items.length})</span>
				</button>
			{/each}
		</div>

		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						const payload = result.data as { adjustments?: ClosingAdjustmentItem[] } | null;
						const count = payload?.adjustments?.length ?? 0;
						toastMessage =
							count > 0
								? `${tr('closingSummaryTitle')} (${count})`
								: tr('closingSummaryEmpty');
						counts = {};
					}
					await update({ reset: false });
				};
			}}
			class="space-y-6"
		>
			{#each visibleGroups as group (group.id)}
				<section class="overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-xs">
					<header class="flex items-center gap-2.5 border-b border-border-warm bg-cream px-4 py-3">
						<span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-navy ring-1 ring-border-warm">
							<CategoryIcon category={group.name} class="h-4 w-4" />
						</span>
						<h2 class="text-base font-bold text-navy">
							{formatCategoryName(group.name, localeState.current)}
						</h2>
						<span class="rounded-full bg-cream-dark px-2.5 py-0.5 text-xs font-bold text-ink-muted tabular-nums">
							{group.items.length}
						</span>
					</header>

					<ul class="divide-y divide-border-warm">
						{#each group.items as item (item.id)}
							{@const diff = getDiff(item)}
							{@const hasValue = (counts[item.id] ?? '').trim() !== ''}
							<li class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
								<div class="min-w-0 flex-1">
									<div class="flex flex-wrap items-center gap-2">
										<p class="text-base font-bold text-ink">{item.name}</p>
										{#if diff !== null}
											{#if diff < 0}
												<span class="rounded-full bg-terracotta px-2.5 py-0.5 text-xs font-bold text-surface tabular-nums">
													{tr('closingMissing')} {Math.abs(diff)} {formatUnit(item.unit, localeState.current)}
												</span>
											{:else if diff > 0}
												<span class="rounded-full bg-sage px-2.5 py-0.5 text-xs font-bold text-surface tabular-nums">
													{tr('closingExtra')} +{diff} {formatUnit(item.unit, localeState.current)}
												</span>
											{:else}
												<span class="rounded-full bg-steel-tint px-2.5 py-0.5 text-xs font-bold text-steel-ink">
													{tr('closingMatches')}
												</span>
											{/if}
										{/if}
									</div>
									<p class="mt-0.5 text-xs font-semibold text-ink-muted tabular-nums">
										{tr('closingSystemStock')}:
										<span class="font-bold text-navy">
											{item.current_stock} {formatUnit(item.unit, localeState.current)}
										</span>
									</p>
								</div>

								<div class="flex items-stretch gap-1.5 sm:w-auto">
									<button
										type="button"
										aria-label={tr('decreaseQty')}
										onclick={() => stepCount(item, -1)}
										class="inline-flex min-h-[50px] min-w-[50px] items-center justify-center rounded-xl border-2 border-border-input bg-cream text-ink hover:bg-cream-dark"
									>
										<Minus class="h-5 w-5" aria-hidden="true" />
									</button>

									<div class="relative flex-1 sm:w-28 sm:flex-none">
										<label for="count_{item.id}" class="sr-only">
											{item.name} {tr('closingPhysicalLabel')}
										</label>
										<input
											id="count_{item.id}"
											name="count_{item.id}"
											type="number"
											inputmode="decimal"
											step="any"
											min="0"
											bind:value={counts[item.id]}
											placeholder={String(item.current_stock)}
											class="min-h-[50px] w-full rounded-xl border-2 px-3 py-2 text-center text-lg font-bold text-ink tabular-nums focus:outline-none {diff !==
												null && diff < 0
												? 'border-terracotta bg-terracotta-tint/35 focus:border-terracotta'
												: diff !== null && diff > 0
													? 'border-sage bg-sage-tint/45 focus:border-sage'
													: 'border-border-input bg-surface focus:border-navy'}"
										/>
									</div>

									<button
										type="button"
										aria-label={tr('increaseQty')}
										onclick={() => stepCount(item, 1)}
										class="inline-flex min-h-[50px] min-w-[50px] items-center justify-center rounded-xl border-2 border-border-input bg-cream text-ink hover:bg-cream-dark"
									>
										<Plus class="h-5 w-5" aria-hidden="true" />
									</button>

									<span class="inline-flex min-h-[50px] items-center rounded-xl bg-cream px-2.5 text-xs font-bold text-ink">
										{formatUnit(item.unit, localeState.current)}
									</span>

									{#if hasValue}
										<button
											type="button"
											aria-label={tr('reset')}
											onclick={() => clearCount(item.id)}
											class="inline-flex min-h-[50px] min-w-[48px] items-center justify-center rounded-xl border-2 border-border-warm bg-surface text-ink-muted hover:bg-cream-dark hover:text-ink"
										>
											<RotateCcw class="h-4 w-4" aria-hidden="true" />
										</button>
									{/if}
								</div>
							</li>
						{/each}
					</ul>
				</section>
			{/each}

			<!-- Sticky mobile/desktop save bar -->
			<div
				class="sticky bottom-3 z-20 flex flex-col gap-2.5 rounded-2xl border-2 border-navy/25 bg-surface/95 p-3.5 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between"
			>
				<div class="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
					<span class="text-sm text-navy">
						{pendingSummary.changed} {tr('closingChangedCount')}
					</span>
					{#if pendingSummary.missing > 0}
						<span class="rounded-full bg-terracotta-tint px-2.5 py-1 text-terracotta-ink">
							{tr('closingMissing')}: {pendingSummary.missing}
						</span>
					{/if}
					{#if pendingSummary.extra > 0}
						<span class="rounded-full bg-sage-tint px-2.5 py-1 text-sage-ink">
							{tr('closingExtra')}: {pendingSummary.extra}
						</span>
					{/if}
				</div>

				<button
					type="submit"
					disabled={submitting || pendingSummary.changed === 0}
					class="min-h-[54px] w-full rounded-xl bg-navy px-6 py-3 text-base font-bold text-surface transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
				>
					{submitting ? tr('closingSavingBtn') : tr('closingSaveBtn')}
				</button>
			</div>
		</form>
	{/if}
</div>

<Toast bind:message={toastMessage} />
