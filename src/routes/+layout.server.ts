import type { LayoutServerLoad } from './$types';
import type { Locale } from '#lib/i18n';

export const load: LayoutServerLoad = async ({ locals, cookies }) => {
	const metaLang = locals.user?.user_metadata?.lang;
	const userCookie = locals.user ? cookies.get(`kitchen_lang_${locals.user.id}`) : undefined;
	const guestCookie = cookies.get('kitchen_lang');
	const raw = metaLang ?? userCookie ?? guestCookie;
	const lang: Locale = raw === 'ml' ? 'ml' : 'en';

	return {
		lang,
		userId: locals.user?.id ?? null
	};
};
