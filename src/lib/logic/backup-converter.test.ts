import { describe, expect, it } from 'vite-plus/test';
import { convertOBDElevenBackup } from './backup-converter.js';
import type { BackupConverterFormSchema } from '../schemas/backup-converter.js';

const backup = [
	'OBDeleven backup for vehicle 12345678901234567890',
	'Backup date: 2026-01-01',
	'    Engine: 01 Engine Control Module',
	'        Identification:',
	'            Software version:',
	'                Software version 12345678901234567890',
	'            Hardware number:',
	'                Hardware number 12345678901234567890',
	'        Coding:',
	'            Long coding:',
	'                ABCDEF0123456789ABCDEF0123456789',
	'        Adaptation:',
	'            Adaptation channel 12345678901234567890:',
	'                Adaptation value 12345678901234567890'
].join('\n');

function options(overrides: Partial<BackupConverterFormSchema> = {}): BackupConverterFormSchema {
	return {
		backup,
		delimiter: ';',
		format: 'compact',
		incBasicBkpInfo: true,
		incBasicCUInfo: true,
		incAdapData: true,
		incAdvIdentData: true,
		addEmptyLinesBtwCUs: true,
		addEmptyLinesBtwAdapAndAdvIdentData: true,
		...overrides
	};
}

describe('convertOBDElevenBackup', () => {
	it('converts a valid backup using the selected delimiter and format', () => {
		const result = convertOBDElevenBackup(options({ format: 'full', delimiter: ',' }));

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data.length).toBeGreaterThan(100);
		expect(result.data).toContain('01,');
		expect(result.data).toContain('Long coding');
	});

	it('omits basic backup information when disabled', () => {
		const result = convertOBDElevenBackup(options({ incBasicBkpInfo: false }));

		expect(result.ok).toBe(true);
		if (!result.ok) return;

		expect(result.data).not.toContain('OBDeleven backup');
	});

	it('rejects backup data without enough sections or indentation levels', () => {
		const result = convertOBDElevenBackup(options({ backup: 'A'.repeat(120) }));

		expect(result.ok).toBe(false);
		if (result.ok) return;

		if (!(result.error instanceof Error)) return;
		expect(result.error.message).toBe('Backup data seems invalid');
	});
});
