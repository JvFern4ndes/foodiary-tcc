import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import KSUID from 'ksuid';

import { s3Client } from '@infra/clients/s3Client';
import { Injectable } from '@kernel/decorators/Injectable';
import { AppConfig } from '@shared/config/AppConfig';
import { minutesToSeconds } from '@shared/utils/minutesToSeconds';

@Injectable()
export class ProfilesFileStorageGateway {
	constructor(private readonly config: AppConfig) { }

	static generatePhotoFileKey({
		accountId,
	}: ProfilesFileStorageGateway.GeneratePhotoFileKeyParams): string {
		const filename = `${KSUID.randomSync().string}.jpeg`;
		return `${accountId}/profile/${filename}`;
	}

	getFileURL(fileKey: string) {
		return `https://${this.config.cdns.mealsCDN}/${fileKey}`;
	}

	async createPOST({
		file,
		accountId,
	}: ProfilesFileStorageGateway.CreatePOSTParams): Promise<ProfilesFileStorageGateway.CreatePOSTResult> {
		const bucket = this.config.storage.mealsBucket;
		const contentType = 'image/jpeg';

		const { url, fields } = await createPresignedPost(s3Client, {
			Bucket: bucket,
			Key: file.key,
			Expires: minutesToSeconds(5),
			Conditions: [
				{ bucket },
				['eq', '$key', file.key],
				['eq', '$Content-Type', contentType],
				['content-length-range', file.size, file.size],
			],
			Fields: {
				'x-amz-meta-accountid': accountId,
			},
		});

		const uploadSignature = Buffer.from(
			JSON.stringify({
				url,
				fields: {
					...fields,
					'Content-Type': contentType,
				},
			}),
		).toString('base64');

		return { uploadSignature };
	}
}

export namespace ProfilesFileStorageGateway {
	export type GeneratePhotoFileKeyParams = {
		accountId: string;
	};

	export type CreatePOSTParams = {
		accountId: string;
		file: {
			key: string;
			size: number;
		};
	};

	export type CreatePOSTResult = {
		uploadSignature: string;
	};
}

