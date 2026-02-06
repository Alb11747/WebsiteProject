import { ConvexHttpClient } from 'convex/browser';

let client: ConvexHttpClient | null = null;

export function getConvexClient(): ConvexHttpClient {
	if (!client) {
		const url = process.env.CONVEX_URL;
		if (!url) {
			throw new Error('CONVEX_URL environment variable is required');
		}
		client = new ConvexHttpClient(url);

		// Set auth if deploy key is available
		const deployKey = process.env.CONVEX_DEPLOY_KEY;
		if (deployKey) {
			client.setAuth(deployKey);
		}
	}
	return client;
}

export function resetClient() {
	client = null;
}
