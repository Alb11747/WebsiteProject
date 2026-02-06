import { query, mutation } from '../../_generated/server';
import { v } from 'convex/values';

export const getUser = query({
	args: { userId: v.id('users') },
	handler: async (ctx, { userId }) => {
		return await ctx.db.get(userId);
	}
});

export const getUserByEmail = query({
	args: { email: v.string() },
	handler: async (ctx, { email }) => {
		return await ctx.db
			.query('users')
			.withIndex('by_email', (q) => q.eq('email', email))
			.first();
	}
});

export const createUser = mutation({
	args: {
		email: v.string(),
		name: v.optional(v.string()),
		avatarUrl: v.optional(v.string())
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('users', {
			...args,
			createdAt: now,
			updatedAt: now
		});
	}
});

export const updateUser = mutation({
	args: {
		userId: v.id('users'),
		name: v.optional(v.string()),
		avatarUrl: v.optional(v.string())
	},
	handler: async (ctx, { userId, ...updates }) => {
		const filtered = Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined));
		return await ctx.db.patch(userId, {
			...filtered,
			updatedAt: Date.now()
		});
	}
});
