import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals, cookies }) => {
	let body: { lang?: unknown } = {};
	try {
		body = (await request.json()) as { lang?: unknown };
	} catch {
		return json({ ok: false, error: 'Invalid request' }, { status: 400 });
	}

	const lang = body.lang === 'ml' ? 'ml' : 'en';
	const cookieOpts = {
		path: '/',
		maxAge: 60 * 60 * 24 * 365,
		httpOnly: false,
		sameSite: 'lax' as const
	};

	cookies.set('kitchen_lang', lang, cookieOpts);

	if (locals.user) {
		cookies.set(`kitchen_lang_${locals.user.id}`, lang, cookieOpts);
		if (locals.supabase) {
			await locals.supabase.auth.updateUser({
				data: { lang }
			});
		}
	}

	return json({ ok: true, lang });
};
