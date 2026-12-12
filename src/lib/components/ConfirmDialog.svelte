<script lang="ts">
	let {
		open = $bindable(false),
		title,
		description,
		confirmLabel = 'Confirm',
		pending = false,
		onConfirm
	}: {
		open: boolean;
		title: string;
		description: string;
		confirmLabel?: string;
		pending?: boolean;
		onConfirm: () => void;
	} = $props();

	function handleKeydown(e: KeyboardEvent) {
		if (open && !pending && e.key === 'Escape') {
			open = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-navy/45 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="confirm-dialog-title"
		tabindex="-1"
		onkeydown={handleKeydown}
		onclick={(e) => {
			if (e.target === e.currentTarget && !pending) open = false;
		}}
	>
		<div class="w-full max-w-md rounded-xl border border-border-warm bg-surface p-5 shadow-lg">
			<h2 id="confirm-dialog-title" class="text-base font-semibold text-ink">{title}</h2>
			<p class="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
			<div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<button
					type="button"
					disabled={pending}
					onclick={() => (open = false)}
					class="min-h-[44px] rounded-lg border border-border-input bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-cream-dark disabled:opacity-50"
				>
					Cancel
				</button>
				<button
					type="button"
					disabled={pending}
					onclick={onConfirm}
					class="min-h-[44px] rounded-lg bg-terracotta px-4 py-2 text-sm font-semibold text-surface hover:bg-terracotta-hover disabled:opacity-60"
				>
					{pending ? 'Working...' : confirmLabel}
				</button>
			</div>
		</div>
	</div>
{/if}
