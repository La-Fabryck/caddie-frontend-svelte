import { fetchData } from '#lib/fetch/index.js';
import { redirectIfUnauthorized } from '#lib/helpers/auth.server.js';
import { requireData } from '#lib/helpers/load.server.js';
import { buildApiUrl } from '#lib/helpers/url.js';
import type { List } from '#lib/response/list.js';
import type { Subscriber } from '#lib/response/subscriber.js';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url, params, depends }) => {
	depends(`app:list:${params.id}`);

	const [listResult, subscribersResult] = await Promise.all([
		fetchData<List>({
			fetch,
			url: buildApiUrl(url.origin, `list/${params.id}`),
		}),
		fetchData<Subscriber[]>({
			fetch,
			url: buildApiUrl(url.origin, 'subscribers'),
		}),
	]);
	redirectIfUnauthorized([listResult, subscribersResult], url);

	const list = requireData(listResult, 'Liste introuvable.');
	const subscribers = requireData(subscribersResult, 'Impossible de charger les abonnements.');
	const subscriptionId = subscribers.find((subscriber) => subscriber.listId === params.id)?.id;

	if (subscriptionId == null) {
		error(404, "Tu n'es pas abonné à cette liste.");
	}

	return { list, subscriptionId };
};
