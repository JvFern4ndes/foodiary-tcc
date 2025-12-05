import 'reflect-metadata';

import { UpdateProfilePhotoController } from '@application/controllers/profiles/UpdateProfilePhotoController';
import { lambdaHttpAdapter } from '@main/adapters/lambdaHttpAdapter';

export const handler = lambdaHttpAdapter(UpdateProfilePhotoController);

