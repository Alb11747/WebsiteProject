import { betterAuth } from 'better-auth';
import { BETTER_AUTH_SECRET } from '$env/static/private';

export const auth = betterAuth({
	secret: BETTER_AUTH_SECRET,

	emailAndPassword: {
		enabled: true,
		autoSignIn: true
	},

	socialProviders: {
		// Google OAuth
		// google: {
		// 	clientId: GOOGLE_CLIENT_ID,
		// 	clientSecret: GOOGLE_CLIENT_SECRET,
		// },
		// GitHub OAuth
		// github: {
		// 	clientId: GITHUB_CLIENT_ID,
		// 	clientSecret: GITHUB_CLIENT_SECRET,
		// },
		// Discord OAuth
		// discord: {
		// 	clientId: DISCORD_CLIENT_ID,
		// 	clientSecret: DISCORD_CLIENT_SECRET,
		// },
		// Twitter/X OAuth
		// twitter: {
		// 	clientId: TWITTER_CLIENT_ID,
		// 	clientSecret: TWITTER_CLIENT_SECRET,
		// },
	},

	session: {
		expiresIn: 60 * 60 * 24 * 30, // 30 days
		updateAge: 60 * 60 * 24 // Update session every 24 hours
	},

	advanced: {
		cookiePrefix: 'alb11747'
	}
});

export type Auth = typeof auth;
