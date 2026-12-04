import { fetchData } from '#lib/fetch/index.js';
import { redirectIfUnauthorized } from '#lib/helpers/auth.server.js';
import { requireData } from '#lib/helpers/load.server.js';
import { buildApiUrl } from '#lib/helpers/url.js';
import type { ItemType } from '#lib/response/item-type.js';
import type { Item } from '#lib/response/item.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url, params, depends }) => {
	depends(`app:list-items:${params.id}`);
	depends('app:item-types');

	const [itemResult, itemTypesResult] = await Promise.all([
		fetchData<Item>({
			fetch,
			url: buildApiUrl(url.origin, `list/${params.id}/items/${params.itemId}`),
		}),
		fetchData<ItemType[]>({
			fetch,
			url: buildApiUrl(url.origin, 'item-types'),
		}),
	]);
	redirectIfUnauthorized([itemResult, itemTypesResult], url);

	return {
		item: requireData(itemResult, 'Article introuvable.'),
		itemTypes: requireData(itemTypesResult, "Impossible de charger les types d'articles."),
	};
};
