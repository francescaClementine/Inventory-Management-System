import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { requireAdmin } from '#lib/server/auth';
import { createSupabaseAdminClient } from '#lib/server/supabase';
import { runDemoSeed } from '#lib/server/seedDemo';

export const POST: RequestHandler = async (event) => {
	await requireAdmin(event);

	try {
		const adminClient = createSupabaseAdminClient();
		const summary = await runDemoSeed(adminClient);
		return json({ ok: true, summary });
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Failed to reset demo data.';
		return json({ ok: false, error: message }, { status: 500 });
	}
};
