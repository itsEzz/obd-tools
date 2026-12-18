import type { RequestEvent } from '@sveltejs/kit';
import { describe, expect, it } from 'vite-plus/test';
import { POST as backupConverter } from '../src/routes/api/bc/+server.js';
import { POST as codingCompare } from '../src/routes/api/cc/+server.js';
import { POST as hexToBinary } from '../src/routes/api/htb/+server.js';
import { POST as prCodes } from '../src/routes/api/prl/+server.js';
import { POST as svm } from '../src/routes/api/svm/+server.js';

type ApiHandler = (event: RequestEvent) => Response | Promise<Response>;

async function postJson(handler: ApiHandler, body: unknown): Promise<Response> {
	return handler({
		request: new Request('http://localhost/api/test', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(body)
		})
	} as RequestEvent);
}

async function postInvalidJson(handler: ApiHandler): Promise<Response> {
	return handler({
		request: new Request('http://localhost/api/test', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: '{'
		})
	} as RequestEvent);
}

describe('tool API endpoints', () => {
	it('returns hexadecimal conversion results', async () => {
		const response = await postJson(hexToBinary, { value: '0A' });

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			result: [{ byteNo: '00', hex: '0A', binary: '00001010' }]
		});
	});

	it('returns coding comparison results', async () => {
		const response = await postJson(codingCompare, {
			value1: '00',
			value2: '01',
			onlyDiff: true
		});

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			result: [{ byteNo: '00', differs: true, hex1: '00', hex2: '01' }]
		});
	});

	it('returns PR code lookup results', async () => {
		const response = await postJson(prCodes, { codes: ['#38'] });

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			result: [{ code: '#38' }]
		});
	});

	it('returns the SVM XOR result', async () => {
		const response = await postJson(svm, { value: '0000' });

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ result: 'c9d2' });
	});

	it.each([
		['hex-to-binary', hexToBinary],
		['coding-compare', codingCompare],
		['PR code lookup', prCodes],
		['SVM XOR', svm]
	])('returns a 400 response for malformed JSON on %s', async (_name, handler) => {
		const response = await postInvalidJson(handler);

		expect(response.status).toBe(400);
		expect(await response.json()).toMatchObject({ error: 'Invalid JSON body' });
	});

	it('rejects invalid input for the coding comparison endpoint', async () => {
		const response = await postJson(codingCompare, { value1: '00', value2: '0000' });

		expect(response.status).toBe(400);
		expect(await response.json()).toMatchObject({ error: 'JSON Body validation failed' });
	});

	it.each([
		['hex-to-binary', hexToBinary, {}],
		['coding-compare', codingCompare, {}],
		['PR code lookup', prCodes, {}],
		['SVM XOR', svm, {}]
	])('rejects missing required input for the %s endpoint', async (_name, handler, body) => {
		const response = await postJson(handler, body);

		expect(response.status).toBe(400);
		expect(await response.json()).toMatchObject({ error: 'JSON Body validation failed' });
	});

	it('rejects non-text backup uploads', async () => {
		const formData = new FormData();
		formData.append('backup', new File(['backup'], 'backup.csv', { type: 'text/csv' }));
		const response = await backupConverter({
			request: new Request('http://localhost/api/bc', { method: 'POST', body: formData })
		} as RequestEvent);

		expect(response.status).toBe(400);
		expect(await response.json()).toMatchObject({ error: 'Form data validation failed' });
	});

	it('rejects a backup upload with no backup file', async () => {
		const response = await backupConverter({
			request: new Request('http://localhost/api/bc', {
				method: 'POST',
				body: new FormData()
			})
		} as RequestEvent);

		expect(response.status).toBe(400);
		expect(await response.json()).toMatchObject({ error: 'Form data validation failed' });
	});

	it('rejects malformed multipart form data', async () => {
		const response = await backupConverter({
			request: new Request('http://localhost/api/bc', {
				method: 'POST',
				headers: { 'content-type': 'multipart/form-data' },
				body: '{'
			})
		} as RequestEvent);

		expect(response.status).toBe(400);
		expect(await response.json()).toMatchObject({ error: 'Invalid multipart form data' });
	});

	it('converts an uploaded backup and returns the result shape', async () => {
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
		const formData = new FormData();
		formData.append('backup', new File([backup], 'backup.txt', { type: 'text/plain' }));
		const response = await backupConverter({
			request: new Request('http://localhost/api/bc', { method: 'POST', body: formData })
		} as RequestEvent);

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({ result: expect.any(String) });
	});
});
