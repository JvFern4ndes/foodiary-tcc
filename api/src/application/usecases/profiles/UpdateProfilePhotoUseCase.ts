import { ResourceNotFound } from '@application/errors/application/ResourceNotFound';
import { ProfileRepository } from '@infra/database/dynamo/repositories/ProfileRepository';
import { ProfilesFileStorageGateway } from '@infra/gateways/ProfilesFileStorageGateway';
import { Injectable } from '@kernel/decorators/Injectable';

@Injectable()
export class UpdateProfilePhotoUseCase {
	constructor(
		private readonly profileRepository: ProfileRepository,
		private readonly profilesFileStorageGateway: ProfilesFileStorageGateway,
	) { }

	async execute({
		accountId,
		fileSize,
	}: UpdateProfilePhotoUseCase.Input): Promise<UpdateProfilePhotoUseCase.Output> {
		const profile = await this.profileRepository.findByAccountId(accountId);

		if (!profile) {
			throw new ResourceNotFound('Profile not found.');
		}

		const fileKey = ProfilesFileStorageGateway.generatePhotoFileKey({ accountId });

		const { uploadSignature } = await this.profilesFileStorageGateway.createPOST({
			accountId,
			file: {
				key: fileKey,
				size: fileSize,
			},
		});

		const photoURL = this.profilesFileStorageGateway.getFileURL(fileKey);

		profile.photoURL = photoURL;

		await this.profileRepository.save(profile);

		return {
			uploadSignature,
			photoURL,
		};
	}
}

export namespace UpdateProfilePhotoUseCase {
	export type Input = {
		accountId: string;
		fileSize: number;
	};

	export type Output = {
		uploadSignature: string;
		photoURL: string;
	};
}

