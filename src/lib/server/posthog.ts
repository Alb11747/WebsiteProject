import { PostHog } from 'posthog-node';
import { PUBLIC_POSTHOG_KEY, PUBLIC_POSTHOG_HOST } from '$env/static/public';

let posthogClient: PostHog | null = null;

export function getPostHogClient(): PostHog {
	if (!posthogClient) {
		posthogClient = new PostHog(PUBLIC_POSTHOG_KEY, {
			host: PUBLIC_POSTHOG_HOST,
			flushAt: 1,
			flushInterval: 0
		});
	}
	return posthogClient;
}

export async function trackServerEvent(
	distinctId: string,
	event: string,
	properties?: Record<string, unknown>
) {
	const client = getPostHogClient();
	client.capture({
		distinctId,
		event,
		properties
	});
}

export async function shutdownPostHog() {
	if (posthogClient) {
		await posthogClient.shutdown();
		posthogClient = null;
	}
}
