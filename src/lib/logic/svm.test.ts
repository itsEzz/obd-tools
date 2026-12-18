import { describe, expect, it } from 'vite-plus/test';
import { svmXor } from './svm.js';

describe('svmXor', () => {
	it('XORs five-digit decimal input with the SVM key and returns decimal output', () => {
		const result = svmXor('00000');

		expect(result).toEqual({ ok: true, data: '51666' });
	});

	it('XORs four-digit hexadecimal input with the SVM key and returns hexadecimal output', () => {
		const result = svmXor('0000');

		expect(result).toEqual({ ok: true, data: 'c9d2' });
	});

	it('returns a failure for an input with an unsupported length', () => {
		const result = svmXor('123');

		expect(result.ok).toBe(false);
		if (result.ok) return;

		if (!(result.error instanceof Error)) return;
		expect(result.error.message).toBe('Invalid input length');
	});
});
