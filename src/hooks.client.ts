import posthog from 'posthog-js';
import { browser } from '$app/environment';

if (browser) {
	const posthogKey = import.meta.env.VITE_PUBLIC_POSTHOG_KEY;
	const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com';

	if (posthogKey) {
		posthog.init(posthogKey, {
			api_host: posthogHost,
			capture_pageview: false, // Manual tracking for SPA
			persistence: 'localStorage',
			autocapture: false
		});
	}
}

export async function handleError({ error, event }: { error: unknown; event: unknown }) {
	if (browser) {
		posthog.capture('client_error', {
			error: error instanceof Error ? error.message : String(error),
			url: (event as { url?: { pathname?: string } })?.url?.pathname
		});
	}
}
