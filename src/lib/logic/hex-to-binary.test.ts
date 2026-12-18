import { describe, expect, it } from 'vite-plus/test';
import { hexToBinary, generateHexToBinaryBBCodeTable } from './hex-to-binary.js';

describe('hexToBinary', () => {
	it('converts bytes to padded binary and exposes bits from least to most significant', () => {
		const result = hexToBinary('0aF0', false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toEqual([
			{
				byteNo: '00',
				hex: '0A',
				binary: '00001010',
				bits: {
					0: false,
					1: true,
					2: false,
					3: true,
					4: false,
					5: false,
					6: false,
					7: false
				}
			},
			{
				byteNo: '01',
				hex: 'F0',
				binary: '11110000',
				bits: {
					0: false,
					1: false,
					2: false,
					3: false,
					4: true,
					5: true,
					6: true,
					7: true
				}
			}
		]);
	});

	it('omits zero-valued bytes when onlySetBytes is enabled', () => {
		const result = hexToBinary('000A00FF', true);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data.map(({ byteNo, hex }) => ({ byteNo, hex }))).toEqual([
			{ byteNo: '01', hex: '0A' },
			{ byteNo: '03', hex: 'FF' }
		]);
	});

	it('keeps zero-valued bytes when onlySetBytes is disabled', () => {
		const result = hexToBinary('0000', false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).toHaveLength(2);
		expect(result.data[0].binary).toBe('00000000');
	});

	it('uses unpadded byte numbers after byte nine', () => {
		const result = hexToBinary('00'.repeat(11), false);

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data[9].byteNo).toBe('09');
		expect(result.data[10].byteNo).toBe('10');
	});

	it('generates a BBCode table linking back to the input', () => {
		const result = hexToBinary('0A', false);
		expect(result.ok).toBe(true);
		if (!result.ok) return;

		const table = generateHexToBinaryBBCodeTable(result.data, '0A');

		expect(table).toContain('[td][center]0A[/center][/td]');
		expect(table).toContain('https://obd-tools.test/htb?hexValue=0A');
	});
});
