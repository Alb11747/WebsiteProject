import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

// Import project-specific table definitions
import { gamesFunGameTables } from './projects/games/funGame/schema';

export default defineSchema({
	// ============================================
	// SHARED TABLES (no prefix)
	// ============================================

	users: defineTable({
		email: v.string(),
		name: v.optional(v.string()),
		avatarUrl: v.optional(v.string()),
		emailVerified: v.optional(v.boolean()),
		createdAt: v.number(),
		updatedAt: v.number()
	}).index('by_email', ['email']),

	sessions: defineTable({
		userId: v.id('users'),
		token: v.string(),
		expiresAt: v.number(),
		ipAddress: v.optional(v.string()),
		userAgent: v.optional(v.string()),
		createdAt: v.number(),
		updatedAt: v.number()
	})
		.index('by_token', ['token'])
		.index('by_user', ['userId']),

	accounts: defineTable({
		userId: v.id('users'),
		provider: v.string(),
		providerAccountId: v.string(),
		accessToken: v.optional(v.string()),
		refreshToken: v.optional(v.string()),
		expiresAt: v.optional(v.number()),
		createdAt: v.number(),
		updatedAt: v.number()
	})
		.index('by_user', ['userId'])
		.index('by_provider', ['provider', 'providerAccountId']),

	verificationTokens: defineTable({
		identifier: v.string(),
		token: v.string(),
		expiresAt: v.number(),
		createdAt: v.number()
	})
		.index('by_token', ['token'])
		.index('by_identifier', ['identifier']),

	// Analytics events (shared, but tagged per project)
	analyticsEvents: defineTable({
		projectId: v.string(),
		userId: v.optional(v.id('users')),
		event: v.string(),
		properties: v.optional(v.any()),
		timestamp: v.number()
	})
		.index('by_project', ['projectId'])
		.index('by_project_event', ['projectId', 'event']),

	// ============================================
	// PROJECT: games/fun-game (prefix: games_funGame_)
	// ============================================
	...gamesFunGameTables
});
