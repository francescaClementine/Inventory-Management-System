<script lang="ts">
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
		class="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-medium text-white shadow-lg sm:left-auto"
	>
		<span class="flex items-center gap-2">
			<span aria-hidden="true" class="font-bold">✓</span>
			<span>{message}</span>
		</span>
		<button
			type="button"
			onclick={() => (message = '')}
			aria-label="Dismiss notification"
			class="min-h-[36px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-100 hover:bg-emerald-700 hover:text-white"
		>
			Dismiss
		</button>
	</div>
{/if}
