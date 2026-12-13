<script lang="ts">
	import { tr } from '#lib/locale.svelte';

	let {
		message = $bindable('')
	}: {
		message: string;
	} = $props();

	$effect(() => {
		if (!message) return;
		const timer = setTimeout(() => {
			message = '';
		}, 4500);
		return () => clearTimeout(timer);
	});
</script>

{#if message}
	<div
		role="status"
		aria-live="polite"
		class="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border-2 border-sage-hover bg-sage px-4 py-3 text-sm font-semibold text-surface shadow-lg sm:left-auto"
	>
		<span class="flex items-center gap-2">
			<span aria-hidden="true" class="text-base font-bold">✓</span>
			<span>{message}</span>
		</span>
		<button
			type="button"
			onclick={() => (message = '')}
			aria-label={tr('toastDismiss')}
			class="min-h-[48px] shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold text-surface underline-offset-2 hover:bg-sage-hover"
		>
			{tr('toastDismiss')}
		</button>
	</div>
{/if}
