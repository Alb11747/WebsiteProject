import { createLogger } from '../../shared/logger';
import { getConvexClient } from '../../shared/convex-client';

const logger = createLogger('games/fun-game');

const PROJECT_ID = process.env.PROJECT_ID || 'games/fun-game';
const SCRAPE_INTERVAL = parseInt(process.env.SCRAPE_INTERVAL_MS || '300000', 10);
const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '3', 10);

let isRunning = false;
let intervalId: ReturnType<typeof setInterval> | null = null;

async function tick() {
	if (!isRunning) return;

	logger.info('Running scheduled tick');

	try {
		const client = getConvexClient();

		// Here you would fetch pending jobs and process them
		// const pendingJobs = await client.query(api.projects.games.funGame.scraper.getPendingJobs, { limit: CONCURRENCY });

		logger.info('Tick completed');
	} catch (error) {
		logger.error('Tick failed', error);
	}
}

async function start() {
	logger.info(`Starting ${PROJECT_ID} worker`);
	logger.info(`Config: interval=${SCRAPE_INTERVAL}ms, concurrency=${CONCURRENCY}`);

	isRunning = true;

	// Run immediately
	await tick();

	// Then run on interval
	intervalId = setInterval(tick, SCRAPE_INTERVAL);

	logger.info('Worker started');
}

async function stop() {
	logger.info('Stopping worker');
	isRunning = false;

	if (intervalId) {
		clearInterval(intervalId);
		intervalId = null;
	}

	logger.info('Worker stopped');
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
	logger.info('Received SIGTERM');
	await stop();
	process.exit(0);
});

process.on('SIGINT', async () => {
	logger.info('Received SIGINT');
	await stop();
	process.exit(0);
});

// Start the worker
start().catch((error) => {
	logger.error('Failed to start worker', error);
	process.exit(1);
});
