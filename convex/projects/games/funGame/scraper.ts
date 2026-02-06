import { action, internalMutation, internalQuery } from '../../../_generated/server';
import { v } from 'convex/values';
import { internal } from '../../../_generated/api';

const TABLE = 'games_funGame_scraperJobs';

export const getPendingJobs = internalQuery({
	args: { limit: v.optional(v.number()) },
	handler: async (ctx, { limit = 10 }) => {
		return await ctx.db
			.query(TABLE as never)
			.withIndex('by_status', (q: { eq: (field: string, value: string) => unknown }) =>
				q.eq('status', 'pending')
			)
			.take(limit);
	}
});

export const getJob = internalQuery({
	args: { jobId: v.string() },
	handler: async (ctx, { jobId }) => {
		return await ctx.db.get(jobId as never);
	}
});

export const updateJobStatus = internalMutation({
	args: {
		jobId: v.string(),
		status: v.string(),
		startedAt: v.optional(v.number()),
		completedAt: v.optional(v.number()),
		result: v.optional(v.any()),
		error: v.optional(v.string())
	},
	handler: async (ctx, { jobId, ...updates }) => {
		const filtered = Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined));
		await ctx.db.patch(jobId as never, filtered as never);
	}
});

export const createJob = internalMutation({
	args: {
		targetUrl: v.string()
	},
	handler: async (ctx, { targetUrl }) => {
		return await ctx.db.insert(
			TABLE as never,
			{
				status: 'pending',
				targetUrl,
				createdAt: Date.now()
			} as never
		);
	}
});

export const runScrapeJob = action({
	args: { jobId: v.string() },
	handler: async (ctx, { jobId }) => {
		// Get job details
		const job = await ctx.runQuery(internal.projects.games.funGame.scraper.getJob, { jobId });
		if (!job) throw new Error('Job not found');

		// Mark as running
		await ctx.runMutation(internal.projects.games.funGame.scraper.updateJobStatus, {
			jobId,
			status: 'running',
			startedAt: Date.now()
		});

		try {
			// Perform scraping
			const response = await fetch((job as { targetUrl: string }).targetUrl);
			const data = await response.text();

			// Parse and process data (placeholder - implement your scraping logic)
			const result = {
				url: (job as { targetUrl: string }).targetUrl,
				contentLength: data.length,
				scrapedAt: Date.now()
			};

			await ctx.runMutation(internal.projects.games.funGame.scraper.updateJobStatus, {
				jobId,
				status: 'completed',
				result,
				completedAt: Date.now()
			});

			return result;
		} catch (error) {
			await ctx.runMutation(internal.projects.games.funGame.scraper.updateJobStatus, {
				jobId,
				status: 'failed',
				error: error instanceof Error ? error.message : 'Unknown error',
				completedAt: Date.now()
			});
			throw error;
		}
	}
});
