<script lang="ts">
	import { enhance } from '$app/forms';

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

<main class="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-8">
	<div class="w-full max-w-md space-y-5">
		<div class="text-center">
			<div
				class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-900 text-lg font-bold text-white"
			>
				IN
			</div>
			<h1 class="text-2xl font-bold tracking-tight text-neutral-900">Hardware Inventory</h1>
			<p class="mt-1 text-sm text-neutral-500">Sign in to manage products, stock, and reports.</p>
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
			class="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6"
		>
			{#if form?.error}
				<div class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
					{form.error}
				</div>
			{/if}

			<div>
				<label for="email" class="mb-1.5 block text-sm font-medium text-neutral-800">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="email"
					required
					bind:value={email}
					placeholder="admin@demo.com"
					class="min-h-[46px] w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none sm:text-sm"
				/>
			</div>

			<div>
				<label for="password" class="mb-1.5 block text-sm font-medium text-neutral-800">
					Password
				</label>
				<input
					id="password"
					name="password"
					type="password"
					autocomplete="current-password"
					required
					bind:value={password}
					placeholder="••••••••"
					class="min-h-[46px] w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none sm:text-sm"
				/>
			</div>

			<button
				type="submit"
				disabled={submitting}
				class="min-h-[48px] w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
			>
				{submitting ? 'Signing in...' : 'Sign in'}
			</button>
		</form>

		<div class="rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-xs font-semibold uppercase tracking-wide text-neutral-500">
					Demo Credentials
				</h2>
				<span class="font-mono text-xs text-neutral-600">
					Password: <strong class="text-neutral-900">{data.demo.password}</strong>
				</span>
			</div>

			<div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
				<button
					type="button"
					onclick={() => fillDemo(data.demo.adminEmail, 'admin')}
					class="flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors {filledRole ===
					'admin'
						? 'border-neutral-900 bg-neutral-100'
						: 'border-neutral-200 bg-neutral-50 hover:border-neutral-400 hover:bg-neutral-100'}"
				>
					<span class="text-xs font-semibold text-neutral-900">Use Admin Demo</span>
					<span class="font-mono text-[11px] text-neutral-500">{data.demo.adminEmail}</span>
				</button>

				<button
					type="button"
					onclick={() => fillDemo(data.demo.staffEmail, 'staff')}
					class="flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors {filledRole ===
					'staff'
						? 'border-neutral-900 bg-neutral-100'
						: 'border-neutral-200 bg-neutral-50 hover:border-neutral-400 hover:bg-neutral-100'}"
				>
					<span class="text-xs font-semibold text-neutral-900">Use Staff Demo</span>
					<span class="font-mono text-[11px] text-neutral-500">{data.demo.staffEmail}</span>
				</button>
			</div>
			{#if filledRole}
				<p class="mt-2.5 text-center text-xs font-medium text-emerald-700" role="status">
					✓ {filledRole === 'admin' ? 'Admin' : 'Staff'} demo credentials filled — tap Sign in above.
				</p>
			{/if}
		</div>
	</div>
</main>
