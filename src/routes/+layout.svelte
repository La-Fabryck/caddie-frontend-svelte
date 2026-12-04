<script lang="ts">
	import '../app.css';
	import {
		NavigationMenuItem,
		NavigationMenuLink,
		NavigationMenuList,
		NavigationMenu,
		Spinner,
		navigationMenuTriggerStyle,
	} from '#lib/components/ui/index.js';
	import { pageTitle } from '#lib/helpers/page-title.js';
	import { buildLoginRedirectSearch } from '#lib/helpers/url.js';
	import { resolve } from '$app/paths';
	import { navigating, page } from '$app/state';

	let { children } = $props();

	const loginSearch = $derived(buildLoginRedirectSearch(page.url.pathname));
</script>

<svelte:head>
	<title>{pageTitle()}</title>
</svelte:head>

<header class="flex justify-end bg-crust">
	<nav
		class="preview flex w-full justify-center p-2 data-[align=center]:items-center data-[align=end]:items-end data-[align=start]:items-start"
	>
		<div class="container-wrapper 3xl:fixed:px-0 px-6">
			<div
				class="3xl:fixed:container h-(--header-height) gap-2 **:data-[slot=separator]:h-4!"
			>
				<NavigationMenu>
					<NavigationMenuList class="flex flex-row items-center justify-center">
						<NavigationMenuItem>
							<NavigationMenuLink>
								{#snippet child()}
									<a
										href={resolve('')}
										class={navigationMenuTriggerStyle({
											class: 'bg-transparent hover:bg-mantle data-[state=open]:bg-mantle',
										})}>Home</a
									>
								{/snippet}
							</NavigationMenuLink>
						</NavigationMenuItem>

						<NavigationMenuItem>
							<NavigationMenuLink>
								{#snippet child()}
									<a
										href="{resolve('login')}{loginSearch}"
										class={navigationMenuTriggerStyle({
											class: 'bg-transparent hover:bg-mantle data-[state=open]:bg-mantle',
										})}>Login</a
									>
								{/snippet}
							</NavigationMenuLink>
						</NavigationMenuItem>

						<NavigationMenuItem>
							<NavigationMenuLink>
								{#snippet child()}
									<a
										href="/404"
										class={navigationMenuTriggerStyle({
											class: 'bg-transparent hover:bg-mantle data-[state=open]:bg-mantle',
										})}>404</a
									>
								{/snippet}
							</NavigationMenuLink>
						</NavigationMenuItem>
					</NavigationMenuList>
				</NavigationMenu>
			</div>
		</div>
	</nav>
</header>

{#if navigating.to != null}
	<div
		class="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-3"
		aria-live="polite"
		aria-busy="true"
	>
		<Spinner class="size-5" />
	</div>
{/if}

<main>
	<div class="py-5">
		<div class="mx-auto max-w-7xl px-6 lg:px-8">
			{@render children()}
		</div>
	</div>
</main>
