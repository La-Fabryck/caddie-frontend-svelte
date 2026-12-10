import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import PageError from './page-error.svelte';

describe('PageError', () => {
	it('shows the message and calls retry', async () => {
		const onRetry = vi.fn();
		await render(PageError, {
			message: 'Impossible de charger.',
			onRetry,
		});

		await expect
			.element(page.getByRole('alert'))
			.toHaveTextContent('Impossible de charger. Réessayer');
		await page.getByRole('button', { name: 'Réessayer' }).click();
		expect(onRetry).toHaveBeenCalledOnce();
	});
});
