import { Controller } from '@application/contracts/Controller';
import { UpdateProfilePhotoUseCase } from '@application/usecases/profiles/UpdateProfilePhotoUseCase';
import { Injectable } from '@kernel/decorators/Injectable';
import { Schema } from '@kernel/decorators/Schema';
import { UpdateProfilePhotoBody, updateProfilePhotoSchema } from './schemas/updateProfilePhotoSchema';

@Injectable()
@Schema(updateProfilePhotoSchema)
export class UpdateProfilePhotoController extends Controller<'private', UpdateProfilePhotoController.Response> {
	constructor(private readonly updateProfilePhotoUseCase: UpdateProfilePhotoUseCase) {
		super();
	}

	protected override async handle({
		accountId,
		body,
	}: Controller.Request<'private', UpdateProfilePhotoBody>): Promise<Controller.Response<UpdateProfilePhotoController.Response>> {
		const { file } = body;

		const { uploadSignature, photoURL } = await this.updateProfilePhotoUseCase.execute({
			accountId,
			fileSize: file.size,
		});

		return {
			statusCode: 200,
			body: {
				uploadSignature,
				photoURL,
			},
		};
	}
}

export namespace UpdateProfilePhotoController {
	export type Response = {
		uploadSignature: string;
		photoURL: string;
	};
}

