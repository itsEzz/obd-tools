import { describe, expect, it } from 'vite-plus/test';
import { generatePrCodesBBCodeTable, lookupPrCodes } from './pr-codes.js';

describe('lookupPrCodes', () => {
	it('finds known codes without case sensitivity and removes repeated input codes', () => {
		const result = lookupPrCodes(['#7u', '#7u'], true);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toHaveLength(1);
		expect(result.data[0].code).toBe('#7U');
	});

	it('omits unknown codes when onlyFoundCodes is enabled', () => {
		const result = lookupPrCodes(['#38', 'XYZ'], true);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data.map(({ code }) => code)).toEqual(['#38']);
	});

	it('includes unknown codes when onlyFoundCodes is disabled', () => {
		const result = lookupPrCodes(['XYZ'], false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toHaveLength(1);
		expect(result.data[0].code).toBe('XYZ');
		expect(result.data[0].codeGroup).toBeTruthy();
		expect(result.data[0].description).toBeTruthy();
	});

	it('generates a BBCode table with a link back to the search', () => {
		const result = lookupPrCodes(['#38'], true);
		expect(result.ok).toBe(true);
		if (!result.ok) return;

		const table = generatePrCodesBBCodeTable(result.data, '#38 ABC');

		expect(table).toContain('[b]#38[/b]');
		expect(table).toContain('https://obd-tools.test/prl?codes=#38+ABC');
	});
});
