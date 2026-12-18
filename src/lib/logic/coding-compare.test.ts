import { describe, expect, it } from 'vite-plus/test';
import { codingCompare, generateCodingCompareBBCodeTable } from './coding-compare.js';

describe('codingCompare', () => {
	it('compares bytes case-insensitively and identifies individual differing bits', () => {
		const result = codingCompare('0a', '0B', false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toHaveLength(1);
		expect(result.data[0]).toMatchObject({
			byteNo: '00',
			differs: true,
			hex1: '0A',
			hex2: '0B',
			bits1: {
				0: { set: false, differs: true },
				1: { set: true, differs: false },
				3: { set: true, differs: false }
			},
			bits2: {
				0: { set: true, differs: true },
				1: { set: true, differs: false },
				3: { set: true, differs: false }
			}
		});
	});

	it('treats hexadecimal values as equivalent regardless of letter case', () => {
		const result = codingCompare('aF09', 'Af09', false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data.every(({ differs }) => !differs)).toBe(true);
		expect(result.data.map(({ hex1, hex2 }) => [hex1, hex2])).toEqual([
			['AF', 'AF'],
			['09', '09']
		]);
	});

	it('omits matching bytes when onlyDiff is enabled', () => {
		const result = codingCompare('00ff10', '00fe10', true);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toHaveLength(1);
		expect(result.data[0]).toMatchObject({
			byteNo: '01',
			differs: true,
			hex1: 'FF',
			hex2: 'FE'
		});
	});

	it('retains matching bytes when onlyDiff is disabled', () => {
		const result = codingCompare('00ff', '00ff', false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toHaveLength(2);
		expect(result.data.every(({ differs }) => !differs)).toBe(true);
	});

	it('generates a BBCode table with the selected inputs and filter state', () => {
		const result = codingCompare('00', '01', true);
		expect(result.ok).toBe(true);
		if (!result.ok) return;

		const table = generateCodingCompareBBCodeTable(result.data, '00', '01', true);

		expect(table).toContain('[td][center]00[/center][/td]');
		expect(table).toContain('[td][center]01[/center][/td]');
		expect(table).toContain('https://obd-tools.test/cc?hexValue1=00&hexValue2=01&onlyDiff=true');
	});
});
