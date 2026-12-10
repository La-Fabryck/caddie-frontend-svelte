<script lang="ts">
	import '../app.css';
	import ListRowsSkeleton, {
		shouldShowListSkeleton,
	} from '#lib/components/list-rows-skeleton.svelte';
	import { buttonVariants, Spinner } from '#lib/components/ui/index.js';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { buildLoginRedirectSearch } from '#lib/helpers/url.js';
	import { resolve } from '$app/paths';
	import { navigating, page } from '$app/state';
	import { ShoppingCart } from '@lucide/svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const loginSearch = $derived(buildLoginRedirectSearch(page.url));
	const showListSkeleton = $derived(
		shouldShowListSkeleton(
			navigating.from?.url.pathname ?? null,
			navigating.to?.url.pathname ?? null,
		),
	);
	const showRouteSpinner = $derived(
		navigating.to != null &&
			showListSkeleton === false &&
			navigating.from?.url.pathname !== navigating.to.url.pathname,
	);
</script>

<svelte:head>
	<title>{pageTitle()}</title>
</svelte:head>

<div class="relative isolate min-h-svh">
	<div
		class="pointer-events-none absolute inset-x-0 -top-32 h-96 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--color-green)_50%,transparent),transparent_68%)] opacity-50"
		aria-hidden="true"
	></div>
	<div
		class="pointer-events-none absolute right-0 bottom-0 size-80 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--color-pink)_45%,transparent),transparent_70%)] opacity-30"
		aria-hidden="true"
	></div>

	<header
		class="sticky top-0 z-40 border-b border-foreground/10 bg-background/70 backdrop-blur-md"
	>
		<div class="mx-auto flex h-16 max-w-2xl items-center justify-between gap-4 px-5">
			<a
				href={resolve('')}
				class="flex items-center gap-2.5 text-lg font-semibold tracking-tight"
			>
				<span
					class="flex size-8 items-center justify-center rounded-xl bg-green text-background shadow-[0_0_18px_var(--color-green)]"
					aria-hidden="true"
				>
					<ShoppingCart class="size-4" />
				</span>
				Caddie
			</a>
			{#if data.signedIn === false}
				<a
					href="{resolve('login')}{loginSearch}"
					class={buttonVariants({ variant: 'ghost', class: 'rounded-full' })}>Connexion</a
				>
			{/if}
		</div>
	</header>

	{#if showRouteSpinner}
		<div
			class="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-3"
			aria-live="polite"
			aria-busy="true"
		>
			<Spinner class="size-5" />
		</div>
	{/if}

	<main class="relative">
		<div class="mx-auto max-w-2xl px-5 py-10">
			{#if showListSkeleton}
				<ListRowsSkeleton />
			{:else}
				{@render children()}
			{/if}
		</div>
	</main>
</div>

<Toaster theme="dark" />
