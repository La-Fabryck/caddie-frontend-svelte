import type { LayoutServerLoad } from './$types';

/** Matches the backend access-token cookie (`ACCESS_COOKIE_NAME`). */
const SESSION_COOKIE = 'SESSION_ID';

export const load: LayoutServerLoad = ({ cookies }) => {
	return {
		signedIn: cookies.get(SESSION_COOKIE) != null,
	};
};
