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
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		role="dialog"
		aria-modal="true"
		aria-labelledby="confirm-dialog-title"
	>
		<div class="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-5 shadow-lg">
			<h2 id="confirm-dialog-title" class="text-base font-semibold text-neutral-900">{title}</h2>
			<p class="mt-2 text-sm text-neutral-600">{description}</p>
			<div class="mt-5 flex justify-end gap-2">
				<button
					type="button"
					disabled={pending}
					onclick={() => (open = false)}
					class="rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
				>
					Cancel
				</button>
				<button
					type="button"
					disabled={pending}
					onclick={onConfirm}
					class="rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
				>
					{pending ? 'Working...' : confirmLabel}
				</button>
			</div>
		</div>
	</div>
{/if}
