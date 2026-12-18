import { describe, expect, it } from 'vite-plus/test';
import { backupConverterApiSchema, backupConverterFormSchema } from './backup-converter.js';
import { codingCompareApiSchema } from './coding-compare.js';
import { hexToBinaryApiSchema } from './hex-to-binary.js';
import { prCodesApiSchema, prCodesFormOutputSchema } from './pr-codes.js';
import { svmApiSchema } from './svm.js';

describe('tool input schemas', () => {
	it('accepts even-length hexadecimal input and rejects malformed bytes', () => {
		expect(hexToBinaryApiSchema.safeParse({ value: '00aF' }).success).toBe(true);
		expect(hexToBinaryApiSchema.safeParse({ value: '0AF' }).success).toBe(false);
		expect(hexToBinaryApiSchema.safeParse({ value: 'GG' }).success).toBe(false);
	});

	it('requires coding values to contain the same number of valid bytes', () => {
		expect(codingCompareApiSchema.safeParse({ value1: '00FF', value2: 'aaff' }).success).toBe(true);
		expect(codingCompareApiSchema.safeParse({ value1: '00', value2: '0000' }).success).toBe(false);
		expect(codingCompareApiSchema.safeParse({ value1: '0', value2: '0' }).success).toBe(false);
	});

	it('validates PR code lists and transforms form input into code arrays', () => {
		expect(prCodesApiSchema.safeParse({ codes: ['#38', '7U1'] }).success).toBe(true);
		expect(prCodesApiSchema.safeParse({ codes: [] }).success).toBe(false);
		expect(prCodesApiSchema.safeParse({ codes: ['bad-code'] }).success).toBe(false);
		expect(prCodesFormOutputSchema.parse({ codes: '#38   7U1' }).codes).toEqual(['#38', '7U1']);
	});

	it('accepts only four-digit hexadecimal or five-digit decimal SVM keys', () => {
		expect(svmApiSchema.safeParse({ value: 'aF09' }).success).toBe(true);
		expect(svmApiSchema.safeParse({ value: '12345' }).success).toBe(true);
		expect(svmApiSchema.safeParse({ value: '1234' }).success).toBe(true);
		expect(svmApiSchema.safeParse({ value: '12G4' }).success).toBe(false);
		expect(svmApiSchema.safeParse({ value: '123456' }).success).toBe(false);
	});

	it('applies form defaults and validates backup file type and extension', async () => {
		expect(backupConverterFormSchema.parse({ backup: 'x'.repeat(100) })).toMatchObject({
			delimiter: ';',
			format: 'compact',
			incBasicBkpInfo: true
		});

		const validFile = new File(['backup contents'], 'backup.txt', { type: 'text/plain' });
		const parsedFile = await backupConverterApiSchema.safeParseAsync({ backup: validFile });
		expect(parsedFile.success).toBe(true);
		if (parsedFile.success) expect(parsedFile.data.backup).toBe('backup contents');

		const invalidFile = new File(['backup contents'], 'backup.csv', { type: 'text/csv' });
		expect((await backupConverterApiSchema.safeParseAsync({ backup: invalidFile })).success).toBe(
			false
		);
	});
});
