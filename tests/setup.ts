import { vi } from 'vite-plus/test';

vi.mock('$app/state', () => ({
	page: {
		url: new URL('https://obd-tools.test')
	}
}));

vi.mock('#lib/utils/umami.js', () => ({
	trackEvent: vi.fn().mockResolvedValue({ ok: true, data: undefined })
}));

vi.mock('#lib/server/logger.js', () => ({
	createChildLogger: () => ({ error: vi.fn() })
}));
