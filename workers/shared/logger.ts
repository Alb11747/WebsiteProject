export interface LogLevel {
	level: 'debug' | 'info' | 'warn' | 'error';
}

export function createLogger(context: string) {
	const formatMessage = (level: string, message: string) => {
		return `[${new Date().toISOString()}] [${level.toUpperCase()}] [${context}] ${message}`;
	};

	return {
		debug: (message: string, ...args: unknown[]) => {
			if (process.env.NODE_ENV !== 'production') {
				console.debug(formatMessage('debug', message), ...args);
			}
		},
		info: (message: string, ...args: unknown[]) => {
			console.info(formatMessage('info', message), ...args);
		},
		warn: (message: string, ...args: unknown[]) => {
			console.warn(formatMessage('warn', message), ...args);
		},
		error: (message: string, error?: unknown) => {
			console.error(formatMessage('error', message), error);
		}
	};
}
