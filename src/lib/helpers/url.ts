import type { ReadonlyURL } from '$app/state';
import type { Path } from '$app/types';

export const LOGIN_REDIRECT_PARAM = 'redirect';

/** `page.url` is ReadonlyURL; load/hooks pass a real URL. */
type AppUrl = ReadonlyURL | URL;

/**
 * Build an URL that prefixes the api route
 *
 * @param route the api route you want to call minus "/api"
 * @returns URL
 */
export function buildApiUrl(origin: string, pathname: string): URL {
	const url = new URL(origin);
	url.pathname = `/api/${pathname}`;
	return url;
}

export function buildListCollectionUrl(
	origin: string,
	{ limit, offset }: { limit: number; offset: number },
): URL {
	const url = buildApiUrl(origin, 'list');
	url.searchParams.set('limit', String(limit));
	url.searchParams.set('offset', String(offset));
	return url;
}

type SafeRedirect = {
	pathname: string;
	/** Includes leading `?`, or `''`. */
	search: string;
};

/**
 * Sanitize a redirect target against the current app origin.
 * Returns pathname (+ search), or empty when missing/invalid, home `/`, auth pages,
 * or a different origin (open-redirect guard).
 */
function safeLoginRedirect(raw: string | null, base: AppUrl): SafeRedirect {
	if (raw == null || raw.startsWith('//') || !raw.startsWith('/')) {
		return { pathname: '', search: '' };
	}

	try {
		const parsed = new URL(raw, base.href);
		if (parsed.origin !== base.origin) {
			return { pathname: '', search: '' };
		}

		const { pathname, search } = parsed;
		if (pathname === '/' || pathname === '/login' || pathname === '/create-account') {
			return { pathname: '', search: '' };
		}

		return { pathname, search };
	} catch {
		return { pathname: '', search: '' };
	}
}

/**
 * Read and sanitize `?redirect=` pathname for `resolve()`.
 * Returns a Kit pathname (`''` is home, no leading slash).
 */
export function loginReturnPath(pageUrl: AppUrl): Path {
	const { pathname } = safeLoginRedirect(pageUrl.searchParams.get(LOGIN_REDIRECT_PARAM), pageUrl);
	return (pathname.startsWith('/') ? pathname.slice(1) : pathname) as Path;
}

/** Search from `?redirect=` (including `?`), or `''`. Append after `resolve(loginReturnPath(...))`. */
export function loginReturnSearch(pageUrl: AppUrl): string {
	return safeLoginRedirect(pageUrl.searchParams.get(LOGIN_REDIRECT_PARAM), pageUrl).search;
}

/**
 * `?redirect=…` when there is a destination, otherwise `''`.
 * On `/login` or `/create-account`, forwards an existing `?redirect=` param.
 * Elsewhere, uses the current pathname + search as the destination.
 */
export function buildLoginRedirectSearch(returnTo: AppUrl): string {
	const onAuthPage = returnTo.pathname === '/login' || returnTo.pathname === '/create-account';
	const raw = onAuthPage
		? returnTo.searchParams.get(LOGIN_REDIRECT_PARAM)
		: `${returnTo.pathname}${returnTo.search}`;

	const { pathname, search } = safeLoginRedirect(raw, returnTo);
	if (pathname === '') {
		return '';
	}
	return `?${LOGIN_REDIRECT_PARAM}=${encodeURIComponent(pathname + search)}`;
}

/** Full `/login` href for SSR `redirect()` (path + optional redirect query). */
export function buildLoginHref(pageUrl: AppUrl): string {
	return `/login${buildLoginRedirectSearch(pageUrl)}`;
}
