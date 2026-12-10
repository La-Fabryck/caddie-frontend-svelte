<script lang="ts" module>
	/** Home and a list detail page: the two screens that are a pile of rows. */
	export function isListRowsPath(pathname: string): boolean {
		if (pathname === '/') {
			return true;
		}

		const match = /^\/list\/([^/]+)$/.exec(pathname);
		return match != null && match[1] !== 'create';
	}

	/**
	 * Skeleton only when arriving on a row screen from another path.
	 * Same-path query updates (list action / sort) must keep the current page.
	 */
	export function shouldShowListSkeleton(
		fromPath: string | null,
		toPath: string | null,
	): boolean {
		if (toPath == null || fromPath === toPath) {
			return false;
		}

		return isListRowsPath(toPath);
	}
</script>

<script lang="ts">
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';

	const rows = [0, 1, 2, 3];
</script>

<div class="space-y-3" aria-busy="true" aria-live="polite">
	<span class="sr-only">Chargement</span>
	<Skeleton class="h-9 w-48" />
	{#each rows as row (row)}
		<Skeleton class="h-20 w-full rounded-xl" />
	{/each}
</div>
