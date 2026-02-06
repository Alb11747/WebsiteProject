import type { Handle } from '@sveltejs/kit';
import { auth } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	// Get session from BetterAuth
	const session = await auth.api.getSession({
		headers: event.request.headers
	});

	// Attach user and session to locals
	event.locals.user = session?.user ?? null;
	event.locals.session = session?.session ?? null;

	const response = await resolve(event);

	return response;
};
