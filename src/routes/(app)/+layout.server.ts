import type { LayoutServerLoad } from './$types';
import { requireAuth } from '#lib/server/auth';

export const load: LayoutServerLoad = async (event) => {
	const { user, role, isAdmin } = await requireAuth(event);
	return {
		userEmail: user.email ?? '',
		role,
		isAdmin
	};
};
