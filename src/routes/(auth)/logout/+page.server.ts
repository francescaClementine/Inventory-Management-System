import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { createSupabaseServerClient } from '#lib/server/supabase';

export const actions: Actions = {
	default: async (event) => {
		const supabase = event.locals.supabase ?? createSupabaseServerClient(event.cookies);
		await supabase.auth.signOut();
		redirect(303, '/login');
	}
};
