import type { PaginatedLists } from '#lib/response/list.js';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import Page from './+page.svelte';

const emptyLists: PaginatedLists = {
	items: [],
	total: 0,
	limit: 10,
	offset: 0,
};

describe('/+page.svelte', () => {
	it('shows the lists heading, create link, and empty copy', async () => {
		await render(Page, {
			data: {
				signedIn: true,
				lists: emptyLists,
			},
			params: {},
			form: null,
		});

		const heading = page.getByRole('heading', { level: 1, name: 'Mes listes de courses' });
		await expect.element(heading).toBeInTheDocument();
		await expect
			.element(page.getByRole('link', { name: 'Nouvelle liste' }))
			.toBeInTheDocument();
		await expect
			.element(page.getByText('Créé ta première liste nondidju !'))
			.toBeInTheDocument();
	});
});
