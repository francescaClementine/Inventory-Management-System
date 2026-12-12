import type { PageServerLoad } from './$types';
import { requireAdmin } from '#lib/server/auth';

export const load: PageServerLoad = async (event) => {
	await requireAdmin(event);
	return {};
};
