import type { LayoutServerLoad } from './$types';
import { getProjectByPath } from '$lib/config/projects';

export const load: LayoutServerLoad = async ({ url, locals }) => {
	const projectConfig = getProjectByPath(url.pathname);

	return {
		user: locals.user,
		session: locals.session,
		project: projectConfig ?? null
	};
};
