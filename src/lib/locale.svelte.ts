import { browser } from '$app/environment';
import { t, type Locale, type TranslationKey } from '#lib/i18n';

export const localeState = $state<{ current: Locale }>({ current: 'en' });

let activeUserId: string | null = null;
let initializedForUser: string | undefined = undefined;

function storageKey(userId: string | null): string {
	return userId ? `kitchen_lang_${userId}` : 'kitchen_lang_guest';
}

export function initLocale(serverLang: Locale, userId: string | null) {
	const userKey = userId ?? '__guest__';
	activeUserId = userId;

	if (initializedForUser !== userKey) {
		initializedForUser = userKey;
		if (browser) {
			const stored = localStorage.getItem(storageKey(userId));
			if (stored === 'en' || stored === 'ml') {
				localeState.current = stored;
				return;
			}
		}
		localeState.current = serverLang;
	}
}

export function tr(key: TranslationKey): string {
	return t(localeState.current, key);
}

export async function setLanguage(next: Locale) {
	localeState.current = next;

	if (!browser) return;

	try {
		localStorage.setItem(storageKey(activeUserId), next);
		document.cookie = `kitchen_lang=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
		if (activeUserId) {
			document.cookie = `kitchen_lang_${activeUserId}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
		}
	} catch {
		// ignore storage quota failures
	}

	try {
		await fetch('/api/language', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ lang: next })
		});
	} catch {
		// offline/weak signal fallback: cookie + localStorage already persisted
	}
}
