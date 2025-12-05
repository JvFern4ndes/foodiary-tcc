/* eslint-disable no-console */
import { promises as fs } from 'fs';
import path from 'path';

const API_URL = 'https://api.meucasua.com.br/meals';
const TOKEN = 'eyJraWQiOiJpWjF2VHEyYkFmajNEV29yUXpZSkZXRmpEZHRjWGwydTZZc1lVam45djBNPSIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiI2M2NjOGEyYS00MDIxLTcwMTAtOWJjNS02MzE4MTdlNzI2NDYiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAuc2EtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3NhLWVhc3QtMV9IY2ZNZ21abE8iLCJjbGllbnRfaWQiOiJwNzFsdW4wamNhZDJjNjltZ29tNmIwcDZoIiwib3JpZ2luX2p0aSI6IjE4YTAyNWE5LTQwZDMtNDM5MS1iOGJmLTFmZDQ4ZTc3OWU1NSIsImludGVybmFsSWQiOiIzNkxqdEtiZUhaRDY2WUVNdVFicGFtbmtpem4iLCJldmVudF9pZCI6IjZjOWFkZjAyLWIzMTYtNDE1Yy04ODViLWJhMjBiYjQ4OGE2MiIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NjQ3OTc0NzQsImV4cCI6MTc2NDg0MDY3NCwiaWF0IjoxNzY0Nzk3NDc0LCJqdGkiOiIyZjFhYmQxNC1iODYxLTRiNjgtODY3OS1kOTkyMGE0ZmI0NzAiLCJ1c2VybmFtZSI6IjYzY2M4YTJhLTQwMjEtNzAxMC05YmM1LTYzMTgxN2U3MjY0NiJ9.chXDB1mNr8F8e2v_xciHyS1ZfrYaom1-iHe1xQ0Y3cUH9XHlBFzDK8McxgOOnl9KXOuRiaaXuMpUdzu_e2vEItOirDgLFlYoMW_x_u9aJAaLdLAFFtDH1POX_ZWgTrqbIPiPPke-DxFZUN1HfSCU4uV6WruZyukzkijCkuIUF9JlFfOGFE6-1YUJEjs7TuvOd3f1m40ZEDbkGqzcQ7XYy25RXASRfZKoUj2JdeOpNKtkegWOxiDLuGf4Jc2Sno_g1_KfLHfGhB6TQJd7UAtIyYCyE3rX2HTjMJSWbu_2MMogFKOvS3QW3mQZ5r4-AkxO-gz1iwOUWzwD6xWdZCTOUQ';

interface IPresignResponse {
	uploadSignature: string;
}

interface IPresignDecoded {
	url: string;
	fields: Record<string, string>;
}

async function readFile(filePath: string, type: 'audio/m4a' | 'image/jpeg'): Promise<{
	data: Buffer;
	size: number;
	type: string;
}> {
	console.log(`🔍 Reading file from disk: ${filePath}`);
	const data = await fs.readFile(filePath);
	return {
		data,
		size: data.length,
		type,
	};
}

async function createMeal(
	fileType: string,
	fileSize: number,
): Promise<IPresignDecoded> {
	console.log(`🚀 Requesting presigned POST for ${fileSize} bytes of type ${fileType}`);
	const res = await fetch(API_URL, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${TOKEN}`,
		},
		body: JSON.stringify({ file: { type: fileType, size: fileSize } }),
	});

	if (!res.ok) {
		throw new Error(`Failed to get presigned POST: ${res.status} ${res.statusText}`);
	}

	const json = (await res.json()) as IPresignResponse;
	const decoded = JSON.parse(
		Buffer.from(json.uploadSignature, 'base64').toString('utf-8'),
	) as IPresignDecoded;

	console.log('✅ Received presigned POST data');
	return decoded;
}

function buildFormData(
	fields: Record<string, string>,
	fileData: Buffer,
	filename: string,
	fileType: string,
): FormData {
	console.log(`📦 Building FormData with ${Object.keys(fields).length} fields and file ${filename}`);
	const form = new FormData();
	for (const [key, value] of Object.entries(fields)) {
		form.append(key, value);
	}
	const blob = new Blob([fileData], { type: fileType });
	form.append('file', blob, filename);
	return form;
}

async function uploadToS3(url: string, form: FormData): Promise<void> {
	console.log(`📤 Uploading to S3 at ${url}`);
	const res = await fetch(url, {
		method: 'POST',
		body: form,
	});

	if (!res.ok) {
		const text = await res.text();
		throw new Error(`S3 upload failed: ${res.status} ${res.statusText} — ${text}`);
	}

	console.log('🎉 Upload completed successfully');
}

async function uploadFile(filePath: string, fileType: 'audio/m4a' | 'image/jpeg'): Promise<void> {
	try {
		const { data, size, type } = await readFile(filePath, fileType);
		const { url, fields } = await createMeal(type, size);
		const form = buildFormData(fields, data, path.basename(filePath), type);
		await uploadToS3(url, form);
	} catch (err) {
		console.error('❌ Error during uploadFile:', err);
		throw err;
	}
}

uploadFile(
	path.resolve(__dirname, 'assets', 'refeicao.jpg'),
	'image/jpeg',
).catch(() => process.exit(1));
