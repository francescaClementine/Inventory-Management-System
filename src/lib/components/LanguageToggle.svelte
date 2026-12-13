<script lang="ts">
	import Languages from '@lucide/svelte/icons/languages';
	import { localeState, setLanguage } from '#lib/locale.svelte';

	let {
		variant = 'header'
	}: {
		variant?: 'header' | 'light';
	} = $props();

	function toggle() {
		setLanguage(localeState.current === 'en' ? 'ml' : 'en');
	}
</script>

<button
	type="button"
	onclick={toggle}
	aria-label={localeState.current === 'en' ? 'Switch language to Malayalam' : 'Switch language to English'}
	class="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors {variant ===
	'header'
		? 'border-mustard/60 bg-navy-hover text-surface hover:bg-surface/15'
		: 'border-border-input bg-surface text-navy hover:bg-cream-dark'}"
>
	<Languages class="h-4 w-4 shrink-0 text-mustard" aria-hidden="true" />
	<span>{localeState.current === 'en' ? 'മലയാളം' : 'English'}</span>
</button>
