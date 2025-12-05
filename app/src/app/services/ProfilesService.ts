import { Gender } from '@app/types/Gender';
import axios from 'axios';
import { Service } from './Service';

export class ProfilesService extends Service {
  static async update(
    payload: ProfilesService.UpdatePayload,
  ): Promise<void> {
    const { data } = await ProfilesService.client.put<void>('/profiles', payload);
    return data;
  }

  static async updatePhoto(
    payload: ProfilesService.UpdatePhotoPayload,
  ): Promise<ProfilesService.UpdatePhotoResponse> {
    const { data } = await ProfilesService.client.post<ProfilesService.UpdatePhotoResponse>(
      '/profiles/photo',
      payload,
    );
    return data;
  }

  static async uploadPhotoToS3(
    uploadSignature: ProfilesService.UploadSignature,
    file: ProfilesService.FileToUpload,
  ): Promise<void> {
    console.log('uploadPhotoToS3 - Starting upload');

    if (!uploadSignature) {
      throw new Error('uploadSignature is undefined');
    }

    if (!uploadSignature.fields) {
      throw new Error('uploadSignature.fields is undefined');
    }

    const formData = new FormData();

    // Add all fields from the signature
    Object.entries(uploadSignature.fields).forEach(([key, value]) => {
      console.log(`uploadPhotoToS3 - Adding field: ${key} = ${value}`);
      formData.append(key, value);
    });

    // Add the file last
    console.log('uploadPhotoToS3 - Adding file to FormData');
    formData.append('file', {
      uri: file.uri,
      type: file.type,
      name: file.name,
    } as any);

    console.log('uploadPhotoToS3 - Posting to S3:', uploadSignature.url);
    await axios.post(uploadSignature.url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('uploadPhotoToS3 - Upload successful');
  }
}

export namespace ProfilesService {
  export type UpdatePayload = {
    name: string;
    birthDate: string; // YYYY-MM-DD format
    gender: Gender;
    height: number;
    weight: number;
  };

  export type UpdatePhotoPayload = {
    file: {
      size: number;
    };
  };

  export type UpdatePhotoResponse = {
    uploadSignature: string;
    photoURL: string;
  };

  export type UploadSignature = {
    url: string;
    fields: Record<string, string>;
  };

  export type FileToUpload = {
    uri: string;
    type: string;
    name: string;
  };
}

