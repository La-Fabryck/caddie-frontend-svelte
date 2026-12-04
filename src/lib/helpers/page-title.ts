const APP_NAME = 'Caddie';

/** Builds `Part · Part · Caddie`, or just `Caddie` when no parts are given. */
export function pageTitle(...parts: Array<string | null | undefined>): string {
	const cleaned = parts.map((part) => part?.trim()).filter((part) => part != null && part !== '');
	return cleaned.length === 0 ? APP_NAME : `${cleaned.join(' · ')} · ${APP_NAME}`;
}
