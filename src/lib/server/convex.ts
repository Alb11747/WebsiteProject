import { ConvexHttpClient } from 'convex/browser';
import { CONVEX_URL } from '$env/static/private';

let convexClient: ConvexHttpClient | null = null;

export function getConvexClient(): ConvexHttpClient {
	if (!convexClient) {
		convexClient = new ConvexHttpClient(CONVEX_URL);
	}
	return convexClient;
}

// Helper to reset client (useful for testing)
export function resetConvexClient() {
	convexClient = null;
}
