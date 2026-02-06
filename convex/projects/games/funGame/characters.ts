import { query, mutation } from '../../../_generated/server';
import { v } from 'convex/values';

const TABLE = 'games_funGame_characters';

export const list = query({
	args: {},
	handler: async (ctx) => {
		return await ctx.db
			.query(TABLE as never)
			.order('desc')
			.collect();
	}
});

export const getBySlug = query({
	args: { slug: v.string() },
	handler: async (ctx, { slug }) => {
		return await ctx.db
			.query(TABLE as never)
			.withIndex('by_slug', (q: { eq: (field: string, value: string) => unknown }) =>
				q.eq('slug', slug)
			)
			.first();
	}
});

export const create = mutation({
	args: {
		name: v.string(),
		slug: v.string(),
		description: v.optional(v.string()),
		stats: v.object({
			health: v.number(),
			attack: v.number(),
			defense: v.number()
		}),
		imageUrl: v.optional(v.string())
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert(
			TABLE as never,
			{
				...args,
				createdAt: now,
				updatedAt: now
			} as never
		);
	}
});

export const update = mutation({
	args: {
		id: v.id(TABLE as never),
		name: v.optional(v.string()),
		description: v.optional(v.string()),
		stats: v.optional(
			v.object({
				health: v.number(),
				attack: v.number(),
				defense: v.number()
			})
		),
		imageUrl: v.optional(v.string())
	},
	handler: async (ctx, { id, ...updates }) => {
		const filtered = Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined));
		return await ctx.db.patch(id, {
			...filtered,
			updatedAt: Date.now()
		} as never);
	}
});

export const remove = mutation({
	args: { id: v.id(TABLE as never) },
	handler: async (ctx, { id }) => {
		return await ctx.db.delete(id);
	}
});
