import { t, type Locale, type TranslationKey } from '#lib/i18n';

export const localeState: { current: Locale } = { current: 'en' };

export function tr(key: TranslationKey): string {
	return t(localeState.current, key);
}
