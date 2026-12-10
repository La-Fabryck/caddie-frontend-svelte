import type { Item } from '#lib/response/item.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import SelectShoppingItem from './select-shopping-item.svelte';

vi.mock('$app/state', () => ({
	page: {
		url: new URL('http://localhost:5173/list/list-1'),
	},
}));

const item = {
	id: 'item-1',
	listId: 'list-1',
	name: 'Pain',
	quantity: 1,
	isInCart: false,
	itemTypeId: null,
	itemType: null,
} satisfies Item;

function jsonResponse(body: unknown): Response {
	const payload = JSON.stringify(body);
	return new Response(payload, {
		status: 200,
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

describe('SelectShoppingItem', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('strikes the name and patches the cart flag', async () => {
		const invalidateItems = vi.fn();
		const fetchMock = vi.fn(async () => jsonResponse({ ...item, isInCart: true }));
		vi.stubGlobal('fetch', fetchMock);

		await render(SelectShoppingItem, { item, invalidateItems });

		await page.getByRole('checkbox', { name: 'Pain' }).click();

		await expect.element(page.getByRole('checkbox', { name: 'Pain' })).toBeChecked();
		await expect.element(page.getByText('Pain')).toHaveClass('line-through');
		await expect.poll(() => fetchMock.mock.calls.length, { timeout: 2000 }).toBe(1);
		await expect.poll(() => invalidateItems.mock.calls.length).toBe(1);

		const request = sentRequest(fetchMock);
		expect(request.method).toBe('PATCH');
		expect(request.url).toBe('http://localhost:5173/api/list/list-1/items/item-1');
		await expect(request.json()).resolves.toEqual({ isInCart: true });
	});
});
