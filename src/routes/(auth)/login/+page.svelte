<script lang="ts">
	import { enhance } from '$app/forms';
	import { friendlyError } from '#lib/i18n';
	import { localeState, tr } from '#lib/locale.svelte';

	let {
		data,
		form
	}: {
		data: {
			demo: {
				adminEmail: string;
				staffEmail: string;
				password: string;
			};
		};
		form?: { error?: string; email?: string } | null;
	} = $props();

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);
	let showDemo = $state(false);
	let filledRole = $state<'admin' | 'staff' | null>(null);

	$effect(() => {
		if (form?.email && !email) {
			email = form.email;
		}
	});

	function fillDemo(targetEmail: string, role: 'admin' | 'staff') {
		email = targetEmail;
		password = data.demo.password;
		filledRole = role;
	}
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
					placeholder="admin@demo.com"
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

		<div class="text-center">
			<button
				type="button"
				onclick={() => (showDemo = !showDemo)}
				class="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-border-input hover:text-navy"
			>
				{tr('quickDemoLogin')}
				<span aria-hidden="true">{showDemo ? '▴' : '▾'}</span>
			</button>

			{#if showDemo}
				<div class="mt-3 rounded-xl border border-border-warm bg-surface p-3 text-left shadow-xs">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div class="flex flex-wrap gap-2">
							<button
								type="button"
								onclick={() => fillDemo(data.demo.adminEmail, 'admin')}
								class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors {filledRole ===
								'admin'
									? 'border-mustard bg-mustard-tint text-navy'
									: 'border-border-warm bg-cream/60 text-navy hover:bg-cream'}"
							>
								{tr('ownerDemo')} ({data.demo.adminEmail})
							</button>
							<button
								type="button"
								onclick={() => fillDemo(data.demo.staffEmail, 'staff')}
								class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors {filledRole ===
								'staff'
									? 'border-mustard bg-mustard-tint text-navy'
									: 'border-border-warm bg-cream/60 text-navy hover:bg-cream'}"
							>
								{tr('staffDemo')} ({data.demo.staffEmail})
							</button>
						</div>
						<span class="font-mono text-[11px] text-ink-muted">
							{tr('password')}: <strong class="text-ink">{data.demo.password}</strong>
						</span>
					</div>
					{#if filledRole}
						<p class="mt-2 text-xs font-semibold text-sage-ink" role="status">
							✓ {filledRole === 'admin' ? tr('ownerDemoFilled') : tr('staffDemoFilled')}
						</p>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</main>
