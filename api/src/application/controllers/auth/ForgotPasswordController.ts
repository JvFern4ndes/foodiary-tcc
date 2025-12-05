import { Controller } from '@application/contracts/Controller';
import { ForgotPasswordUseCase } from '@application/usecases/auth/ForgotPassowordUseCase';
import { Injectable } from '@kernel/decorators/Injectable';
import { Schema } from '@kernel/decorators/Schema';
import { ForgotPasswordBody, ForgotPasswordSchema } from './schemas/ForgotPasswordSchema';

@Injectable()
@Schema(ForgotPasswordSchema)
export class ForgotPasswordController extends Controller<'public', ForgotPasswordController.Response> {
	constructor(private readonly forgotPasswordUseCase: ForgotPasswordUseCase) {
		super();
	}

	protected override async handle(
		{ body }: Controller.Request<'public', ForgotPasswordBody>,
	): Promise<Controller.Response<ForgotPasswordController.Response>> {
		try {
			const { email } = body;

			await this.forgotPasswordUseCase.execute({
				email,
			});
		} catch { }

		return {
			statusCode: 204,
		};

	}
}

export namespace ForgotPasswordController {
	export type Response = null
}
