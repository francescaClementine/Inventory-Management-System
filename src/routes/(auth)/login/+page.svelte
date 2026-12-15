<script lang="ts">
	import { enhance } from '$app/forms';
	import { friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';

	let {
		form
	}: {
		form?: { error?: string; email?: string } | null;
	} = $props();

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);

	$effect(() => {
		if (form?.email && !email) {
			email = form.email;
		}
	});
</script>

<main class="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-6">
	<div class="w-full max-w-md space-y-5">
		<div class="text-center">
			<div
				class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-lg font-extrabold text-mustard shadow-sm ring-2 ring-mustard/50"
			>
				KS
			</div>
			<h1 class="text-2xl font-bold tracking-tight text-navy">{tr('appName')}</h1>
			<p class="mt-1 text-sm font-medium text-ink-muted">{tr('loginSubtitle')}</p>
		</div>

		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					submitting = false;
					await update();
				};
			}}
			class="space-y-4 rounded-2xl border-2 border-border-warm bg-surface p-5 shadow-xs sm:p-6"
		>
			{#if form?.error}
				<div
					class="rounded-xl border-2 border-terracotta/50 bg-terracotta-tint px-4 py-3 text-sm font-semibold text-terracotta-ink"
				>
					{friendlyError(form.error, localeState.current)}
				</div>
			{/if}

			<div>
				<label for="email" class="mb-1.5 block text-sm font-semibold text-ink">{tr('email')}</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="email"
					required
					bind:value={email}
					placeholder="you@example.com"
					class="min-h-[50px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 focus:border-navy focus:outline-none sm:text-sm"
				/>
			</div>

			<div>
				<label for="password" class="mb-1.5 block text-sm font-semibold text-ink">
					{tr('password')}
				</label>
				<input
					id="password"
					name="password"
					type="password"
					autocomplete="current-password"
					required
					bind:value={password}
					placeholder="••••••••"
					class="min-h-[50px] w-full rounded-xl border-2 border-border-input bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 focus:border-navy focus:outline-none sm:text-sm"
				/>
			</div>

			<button
				type="submit"
				disabled={submitting}
				class="min-h-[54px] w-full rounded-xl bg-navy px-4 py-3 text-base font-bold text-surface hover:bg-navy-hover disabled:opacity-60"
			>
				{submitting ? tr('signingIn') : tr('signIn')}
			</button>
		</form>
	</div>
</main>
