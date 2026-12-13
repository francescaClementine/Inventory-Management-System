<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { initLocale } from '#lib/locale.svelte';
	import type { Locale } from '#lib/i18n';
	import type { Snippet } from 'svelte';

	let {
		data,
		children
	}: {
		data: { lang: Locale; userId: string | null };
		children: Snippet;
	} = $props();

	$effect(() => {
		initLocale(data.lang, data.userId);
	});

	onMount(() => {
		if ('serviceWorker' in navigator) {
			navigator.serviceWorker.register('/sw.js').catch(() => {});
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
