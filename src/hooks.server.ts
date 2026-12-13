import { error, json, redirect, type Handle } from '@sveltejs/kit';
import { createSupabaseServerClient } from '#lib/server/supabase';

const ADMIN_PREFIXES = ['/products/new', '/settings', '/api/admin'];

function isAdminOnlyPath(pathname: string): boolean {
	if (ADMIN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
		return true;
	}
	return /^\/products\/[^/]+\/edit\/?$/.test(pathname);
}

function isProtectedPath(pathname: string): boolean {
	return (
		pathname === '/dashboard' ||
		pathname.startsWith('/dashboard/') ||
		pathname === '/products' ||
		pathname.startsWith('/products/') ||
		pathname === '/stock' ||
		pathname.startsWith('/stock/') ||
		pathname === '/reports' ||
		pathname.startsWith('/reports/') ||
		pathname === '/settings' ||
		pathname.startsWith('/settings/') ||
		pathname === '/api/admin' ||
		pathname.startsWith('/api/admin/')
	);
}

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;
	const needsAuthCheck =
		pathname === '/' ||
		pathname === '/login' ||
		pathname === '/logout' ||
		pathname === '/api/language' ||
		isProtectedPath(pathname);

	const supabase = createSupabaseServerClient(event.cookies);
	event.locals.supabase = supabase;
	event.locals.user = null;
	event.locals.profile = null;

	if (!needsAuthCheck) {
		return resolve(event);
	}

	const {
		data: { user }
	} = await supabase.auth.getUser();

	event.locals.user = user ?? null;

	if (user) {
		const { data: profile } = await supabase
			.from('profiles')
			.select('id, role, email, full_name')
			.eq('id', user.id)
			.maybeSingle();

		const role = profile?.role === 'admin' ? 'admin' : 'staff';
		event.locals.profile = {
			id: user.id,
			role,
			email: profile?.email ?? user.email ?? '',
			full_name: profile?.full_name ?? null
		};
	}

	if (pathname === '/login' && event.locals.user) {
		redirect(303, '/dashboard');
	}

	if (isProtectedPath(pathname) && !event.locals.user) {
		if (pathname.startsWith('/api/')) {
			return json({ error: 'Authentication required' }, { status: 401 });
		}
		redirect(303, '/login');
	}

	if (isAdminOnlyPath(pathname) && event.locals.profile?.role !== 'admin') {
		if (pathname.startsWith('/api/')) {
			return json({ error: 'Owner access required' }, { status: 403 });
		}
		error(403, 'Owner access required.');
	}

	return resolve(event);
};
