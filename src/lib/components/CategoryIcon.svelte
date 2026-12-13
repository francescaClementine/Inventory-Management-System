<script lang="ts">
	import Wheat from '@lucide/svelte/icons/wheat';
	import Flame from '@lucide/svelte/icons/flame';
	import Droplets from '@lucide/svelte/icons/droplets';
	import Fish from '@lucide/svelte/icons/fish';
	import Carrot from '@lucide/svelte/icons/carrot';
	import Egg from '@lucide/svelte/icons/egg';
	import Coffee from '@lucide/svelte/icons/coffee';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import Package from '@lucide/svelte/icons/package';
	import Tag from '@lucide/svelte/icons/tag';
	import { getCategoryIconKey } from '#lib/i18n';

	let {
		category,
		class: className = 'h-4 w-4 shrink-0'
	}: {
		category: string | null | undefined;
		class?: string;
	} = $props();

	const iconKey = $derived(getCategoryIconKey(category));
</script>

{#if iconKey === 'rice'}
	<Wheat class={className} aria-hidden="true" />
{:else if iconKey === 'spices'}
	<Flame class={className} aria-hidden="true" />
{:else if iconKey === 'oil'}
	<Droplets class={className} aria-hidden="true" />
{:else if iconKey === 'meat'}
	<Fish class={className} aria-hidden="true" />
{:else if iconKey === 'veg'}
	<Carrot class={className} aria-hidden="true" />
{:else if iconKey === 'dairy'}
	<Egg class={className} aria-hidden="true" />
{:else if iconKey === 'bev'}
	<Coffee class={className} aria-hidden="true" />
{:else if iconKey === 'cleaning'}
	<Sparkles class={className} aria-hidden="true" />
{:else if iconKey === 'packaging'}
	<Package class={className} aria-hidden="true" />
{:else}
	<Tag class={className} aria-hidden="true" />
{/if}
