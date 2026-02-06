import { createLogger } from '../../shared/logger';
import { getConvexClient } from '../../shared/convex-client';

const logger = createLogger('fun-game/scheduler');

interface SchedulerConfig {
	projectId: string;
	intervalMs: number;
	concurrency: number;
}

export class ScraperScheduler {
	private projectId: string;
	private intervalMs: number;
	private concurrency: number;
	private isRunning = false;
	private intervalId: ReturnType<typeof setInterval> | null = null;

	constructor(config: SchedulerConfig) {
		this.projectId = config.projectId;
		this.intervalMs = config.intervalMs;
		this.concurrency = config.concurrency;
	}

	async start() {
		this.isRunning = true;
		logger.info(`Starting scheduler with ${this.intervalMs}ms interval`);

		// Run immediately on start
		await this.tick();

		// Then run on interval
		this.intervalId = setInterval(() => this.tick(), this.intervalMs);
	}

	async stop() {
		this.isRunning = false;
		if (this.intervalId) {
			clearInterval(this.intervalId);
			this.intervalId = null;
		}
		logger.info('Scheduler stopped');
	}

	private async tick() {
		if (!this.isRunning) return;

		try {
			const client = getConvexClient();

			// Fetch pending jobs
			// const pendingJobs = await client.query(...);

			logger.info('Scheduler tick completed');
		} catch (error) {
			logger.error('Scheduler tick failed', error);
		}
	}

	private async processJob(jobId: string) {
		try {
			const client = getConvexClient();

			// Run the scrape action
			// await client.action(api.projects.games.funGame.scraper.runScrapeJob, { jobId });

			logger.info(`Job ${jobId} completed`);
		} catch (error) {
			logger.error(`Job ${jobId} failed`, error);
		}
	}
}
