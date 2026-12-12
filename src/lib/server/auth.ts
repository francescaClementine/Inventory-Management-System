import { error, redirect, type RequestEvent } from '@sveltejs/kit';
import { createSupabaseServerClient } from '#lib/server/supabase';

export type UserRole = 'admin' | 'staff';

export interface AuthContext {
	supabase: ReturnType<typeof createSupabaseServerClient>;
	user: NonNullable<App.Locals['user']>;
	role: UserRole;
	isAdmin: boolean;
}

export async function requireAuth(event: RequestEvent): Promise<AuthContext> {
	const supabase = event.locals.supabase ?? createSupabaseServerClient(event.cookies);

	let user = event.locals.user ?? null;
	if (!user) {
		const { data } = await supabase.auth.getUser();
		user = data.user ?? null;
	}

	if (!user) {
		redirect(303, '/login');
	}

	let role: UserRole = event.locals.profile?.role ?? 'staff';
	if (!event.locals.profile) {
		const { data: profile } = await supabase
			.from('profiles')
			.select('role')
			.eq('id', user.id)
			.maybeSingle();

		if (profile?.role === 'admin') {
			role = 'admin';
		}
	}

	return {
		supabase,
		user,
		role,
		isAdmin: role === 'admin'
	};
}

export async function requireAdmin(event: RequestEvent): Promise<AuthContext> {
	const ctx = await requireAuth(event);
	if (!ctx.isAdmin) {
		error(403, 'Admin access required.');
	}
	return ctx;
}
