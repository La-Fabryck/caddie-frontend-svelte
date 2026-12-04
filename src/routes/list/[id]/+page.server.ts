import { fetchData } from '#lib/fetch/index.js';
import { redirectIfUnauthorized } from '#lib/helpers/auth.server.js';
import { requireData } from '#lib/helpers/load.server.js';
import { buildApiUrl } from '#lib/helpers/url.js';
import type { Item } from '#lib/response/item.js';
import type { List } from '#lib/response/list.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url, params, depends }) => {
	depends(`app:list:${params.id}`);
	depends(`app:list-items:${params.id}`);

	const [listResult, itemsResult] = await Promise.all([
		fetchData<List>({ fetch, url: buildApiUrl(url.origin, `list/${params.id}`) }),
		fetchData<Item[]>({ fetch, url: buildApiUrl(url.origin, `list/${params.id}/items`) }),
	]);
	redirectIfUnauthorized([listResult, itemsResult], url);

	return {
		list: requireData(listResult, 'Liste introuvable.'),
		items: requireData(itemsResult, 'Impossible de charger les articles.'),
	};
};
