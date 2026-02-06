import { defineTable } from 'convex/server';
import { v } from 'convex/values';

// Table name prefix for this project
const PREFIX = 'games_funGame_';

export const gamesFunGameTables = {
	[`${PREFIX}characters`]: defineTable({
		name: v.string(),
		slug: v.string(),
		description: v.optional(v.string()),
		stats: v.object({
			health: v.number(),
			attack: v.number(),
			defense: v.number()
		}),
		imageUrl: v.optional(v.string()),
		scrapedData: v.optional(v.any()),
		lastScrapedAt: v.optional(v.number()),
		createdAt: v.number(),
		updatedAt: v.number()
	})
		.index('by_slug', ['slug'])
		.index('by_name', ['name']),

	[`${PREFIX}scraperJobs`]: defineTable({
		status: v.union(
			v.literal('pending'),
			v.literal('running'),
			v.literal('completed'),
			v.literal('failed')
		),
		targetUrl: v.string(),
		result: v.optional(v.any()),
		error: v.optional(v.string()),
		startedAt: v.optional(v.number()),
		completedAt: v.optional(v.number()),
		createdAt: v.number()
	}).index('by_status', ['status']),

	[`${PREFIX}settings`]: defineTable({
		key: v.string(),
		value: v.any(),
		updatedAt: v.number()
	}).index('by_key', ['key'])
};

// Type-safe table name exports
export const FunGameTables = {
	characters: `${PREFIX}characters` as const,
	scraperJobs: `${PREFIX}scraperJobs` as const,
	settings: `${PREFIX}settings` as const
};
