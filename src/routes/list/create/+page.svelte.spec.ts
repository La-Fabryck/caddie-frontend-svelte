import { goto } from '$app/navigation';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import CreateListPage from './+page.svelte';

vi.mock('$app/state', () => ({
	page: {
		url: new URL('http://localhost:5173/list/create'),
	},
}));

vi.mock('$app/navigation', () => ({
	goto: vi.fn(),
	beforeNavigate: vi.fn(),
	invalidateAll: vi.fn(),
}));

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

describe('Create list', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.mocked(goto).mockClear();
	});

	it('posts the form and opens the new list', async () => {
		const fetchMock = vi.fn(async () => jsonResponse({ id: 'list-new' }));
		vi.stubGlobal('fetch', fetchMock);

		await render(CreateListPage);

		await page.getByRole('textbox', { name: 'Nom de la liste' }).fill('Courses');
		await page.getByRole('textbox', { name: 'Ton surnom' }).fill('Bin');
		await page.getByRole('button', { name: 'Créer' }).click();

		await expect.poll(() => vi.mocked(goto).mock.calls.length).toBe(1);
		expect(vi.mocked(goto)).toHaveBeenCalledWith('/list/list-new', { replace: true });

		const request = sentRequest(fetchMock);
		expect(request.method).toBe('POST');
		expect(request.url).toBe('http://localhost:5173/api/list');
		await expect(request.json()).resolves.toEqual({ title: 'Courses', pseudonym: 'Bin' });
	});

	it('shows the title error and stays on the form', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => jsonResponse({ title: [{ message: 'LIST_TITLE' }] }, 400)),
		);

		await render(CreateListPage);

		await page.getByRole('textbox', { name: 'Nom de la liste' }).fill(' ');
		await page.getByRole('textbox', { name: 'Ton surnom' }).fill('Bin');
		await page.getByRole('button', { name: 'Créer' }).click();

		await expect
			.element(page.getByText('Mais non ! Le nom  de ta liste ne peut pas être vide'))
			.toBeInTheDocument();
		expect(vi.mocked(goto)).not.toHaveBeenCalled();
	});
});
