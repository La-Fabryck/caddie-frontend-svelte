import { describe, expect, it } from 'vitest';
import { shouldShowListSkeleton } from './list-rows-skeleton.svelte';

describe('shouldShowListSkeleton', () => {
	it('stays hidden when a list page only changes its query', () => {
		expect(shouldShowListSkeleton('/list/abc', '/list/abc')).toBe(false);
	});

	it('shows when navigation lands on home or a list', () => {
		expect(shouldShowListSkeleton('/login', '/')).toBe(true);
		expect(shouldShowListSkeleton('/', '/list/abc')).toBe(true);
		expect(shouldShowListSkeleton(null, '/list/abc')).toBe(true);
	});

	it('stays hidden for other routes', () => {
		expect(shouldShowListSkeleton('/', '/list/create')).toBe(false);
		expect(shouldShowListSkeleton(null, null)).toBe(false);
	});
});
