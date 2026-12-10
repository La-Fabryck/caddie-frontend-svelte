import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
/* eslint-disable no-console */
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
	const { VITE_BACKEND_URL: backendUrl } = loadEnv(mode, process.cwd());
	if (mode === 'development' && (backendUrl == null || backendUrl.trim() === '')) {
		throw new Error(
			'VITE_BACKEND_URL is required. Copy .env.sample to .env and set VITE_BACKEND_URL (e.g. http://localhost:3001).',
		);
	}

	return {
		plugins: [
			tailwindcss(),
			sveltekit({
				// Consult https://svelte.dev/docs/kit/integrations
				// for more information about preprocessors
				preprocess: vitePreprocess(),

				// alias: {
				// 	// an alias ending /* will only match
				// 	// the contents of a directory, not the directory itself
				// 	// '$components/*': 'src/components/*'
				// },
				extensions: ['.svelte'],
				adapter: adapter(),
			}),
		],
		ssr: {
			// svelte-sonner ships .svelte files; Node cannot import those if Vite externalizes the package.
			noExternal: ['svelte-sonner'],
		},
		server: {
			host: '0.0.0.0',
			proxy: {
				'/api': {
					target: backendUrl,
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/api/, ''),
					configure: (proxy) => {
						proxy.on('error', (err) => {
							console.log('proxy error', err);
						});
						proxy.on('proxyReq', (_proxyReq, req) => {
							console.log('Sending Request to the Target:', req.method, req.url);
						});
						proxy.on('proxyRes', (proxyRes, req) => {
							console.log(
								'Received Response from the Target:',
								proxyRes.statusCode,
								req.url,
							);
						});
					},
				},
			},
		},
		test: {
			expect: { requireAssertions: true },
			projects: [
				{
					extends: './vite.config.ts',
					test: {
						name: 'client',
						browser: {
							enabled: true,
							provider: playwright(),
							instances: [{ browser: 'chromium', headless: true }],
						},
						include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
						exclude: ['src/lib/server/**'],
					},
				},
			],
		},
	};
});
