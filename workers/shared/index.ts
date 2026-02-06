// Shared worker entry point
// This file can be used to run common worker tasks or as worker manager

console.log('Worker manager starting...');
console.log('Environment:', {
	convexUrl: process.env.CONVEX_URL ? '***' : 'not set',
	redisUrl: process.env.REDIS_URL || 'not set'
});

// Keep the process running
setInterval(() => {
	console.log(`[${new Date().toISOString()}] Worker manager heartbeat`);
}, 60000);

console.log('Worker manager started. Press Ctrl+C to stop.');
