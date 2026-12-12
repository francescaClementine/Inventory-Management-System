import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import type { Actions, PageServerLoad } from './$types';
import { createSupabaseServerClient } from '#lib/server/supabase';
import { DEMO_ADMIN_EMAIL, DEMO_PASSWORD, DEMO_STAFF_EMAIL } from '#lib/server/seedDemo';

const loginSchema = z.object({
	email: z.string().trim().email('Enter a valid email address'),
	password: z.string().min(1, 'Password is required')
});

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) {
		redirect(303, '/dashboard');
	}
	return {
		demo: {
			adminEmail: DEMO_ADMIN_EMAIL,
			staffEmail: DEMO_STAFF_EMAIL,
			password: DEMO_PASSWORD
		}
	};
};

export const actions: Actions = {
	default: async (event) => {
		const formData = await event.request.formData();
		const email = String(formData.get('email') ?? '');
		const password = String(formData.get('password') ?? '');

		const parsed = loginSchema.safeParse({ email, password });
		if (!parsed.success) {
			return fail(400, {
				error: parsed.error.issues[0]?.message ?? 'Invalid credentials',
				email
			});
		}

		const supabase = event.locals.supabase ?? createSupabaseServerClient(event.cookies);
		const { error } = await supabase.auth.signInWithPassword({
			email: parsed.data.email,
			password: parsed.data.password
		});

		if (error) {
			return fail(401, {
				error: 'Invalid email or password.',
				email: parsed.data.email
			});
		}

		redirect(303, '/dashboard');
	}
};
