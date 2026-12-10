import { Toaster } from '#lib/components/ui/sonner/index.js';
import type { DateString } from '#lib/helpers/date.js';
import type { PaginatedLists } from '#lib/response/list.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ShoppingLists from './shopping-lists.svelte';

vi.mock('$app/state', () => ({
	page: {
		url: new URL('http://localhost:5173/'),
	},
}));

function date(value: string): DateString {
	return value as DateString;
}

const lists = {
	items: [
		{
			id: 'list-1',
			title: 'Courses',
			isArchived: false,
			createdAt: date('2026-01-01T00:00:00.000Z'),
			updatedAt: date('2026-01-02T00:00:00.000Z'),
		},
	],
	total: 1,
	limit: 10,
	offset: 0,
} satisfies PaginatedLists;

function jsonResponse(body: unknown, status = 200): Response {
	const payload = JSON.stringify(body);
	return new Response(payload, {
		status,
		headers: {
			'content-type': 'application/json',
			'content-length': String(new TextEncoder().encode(payload).length),
		},
	});
}

function sentRequest(fetchMock: ReturnType<typeof vi.fn>): Request {
	const request = fetchMock.mock.calls[0]?.[0];
	if (!(request instanceof Request)) {
		throw new Error('expected a Request');
	}
	return request;
}

describe('ShoppingLists', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('toasts a failed archive instead of an inline alert', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(null, { status: 500 })),
		);

		await render(Toaster, { theme: 'dark' });
		await render(ShoppingLists, { initial: lists });

		await page.getByRole('button', { name: 'Actions de la liste' }).click();
		await page.getByRole('menuitem', { name: 'Archiver' }).click();

		await expect
			.element(page.getByText("Impossible de mettre à jour l'archivage."))
			.toBeInTheDocument();
		await expect.element(page.getByRole('alert')).not.toBeInTheDocument();
	});

	it('marks the list archived after a successful update', async () => {
		const fetchMock = vi.fn(async () => jsonResponse({ ...lists.items[0], isArchived: true }));
		vi.stubGlobal('fetch', fetchMock);

		await render(ShoppingLists, { initial: lists });

		await page.getByRole('button', { name: 'Actions de la liste' }).click();
		await page.getByRole('menuitem', { name: 'Archiver' }).click();

		await expect.element(page.getByText('Archivée')).toBeInTheDocument();

		const request = sentRequest(fetchMock);
		expect(request.method).toBe('PATCH');
		expect(request.url).toBe('http://localhost:5173/api/list/list-1');
		await expect(request.json()).resolves.toEqual({ isArchived: true });
	});
});
