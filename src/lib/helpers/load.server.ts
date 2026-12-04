import { error } from '@sveltejs/kit';

/** Unwrap a successful fetchData result or throw a SvelteKit page error. */
export function requireData<T>(result: { status: number; data: T | null }, message: string): T {
	if (result.data != null) {
		return result.data;
	}

	const status = result.status >= 400 && result.status < 600 ? result.status : 502;
	error(status, message);
}
