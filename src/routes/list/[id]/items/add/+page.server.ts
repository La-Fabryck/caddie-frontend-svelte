import { fetchData } from '#lib/fetch/index.js';
import { redirectIfUnauthorized } from '#lib/helpers/auth.server.js';
import { requireData } from '#lib/helpers/load.server.js';
import { buildApiUrl } from '#lib/helpers/url.js';
import type { ItemType } from '#lib/response/item-type.js';
import type { List } from '#lib/response/list.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url, params, depends }) => {
	depends(`app:list:${params.id}`);
	depends('app:item-types');

	const [listResult, itemTypesResult] = await Promise.all([
		fetchData<List>({
			fetch,
			url: buildApiUrl(url.origin, `list/${params.id}`),
		}),
		fetchData<ItemType[]>({
			fetch,
			url: buildApiUrl(url.origin, 'item-types'),
		}),
	]);
	redirectIfUnauthorized([listResult, itemTypesResult], url);

	return {
		list: requireData(listResult, 'Liste introuvable.'),
		itemTypes: requireData(itemTypesResult, "Impossible de charger les types d'articles."),
	};
};
