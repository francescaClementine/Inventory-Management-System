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
		class="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-emerald-700 px-4 py-3.5 text-sm font-medium text-white shadow-lg sm:left-auto"
	>
		<span>{message}</span>
		<button
			type="button"
			onclick={() => (message = '')}
			aria-label="Dismiss notification"
			class="rounded-md px-2 py-1 text-xs text-emerald-100 hover:bg-emerald-600 hover:text-white"
		>
			Dismiss
		</button>
	</div>
{/if}
