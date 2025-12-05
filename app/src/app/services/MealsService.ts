import { Meal } from '@app/types/Meal';
import axios from 'axios';
import { Service } from './Service';

export class MealsService extends Service {
  static async getMealsByDate(date: string): Promise<MealsService.GetMealsByDateResponse> {
    const { data } = await this.client.get<MealsService.GetMealsByDateResponse>(
      '/meals',
      {
        params: {
          date,
        },
      },
    );

    await new Promise(resolve => setTimeout(resolve, 3000));

    return {
      meals: data.meals.map(meal => ({
        ...meal,
        createdAt: new Date(meal.createdAt),
      })),
    };
  }

  static async createMeal(payload: MealsService.CreateMealPayload): Promise<MealsService.CreateMealResponse> {
    const { data } = await this.client.post<{ mealId: string; uploadSignature: string }>(
      '/meals',
      payload,
    );

    console.log('createMeal - API Response:', data);

    // Decode the base64 uploadSignature
    const decodedSignature = JSON.parse(
      atob(data.uploadSignature),
    ) as MealsService.UploadSignature;

    console.log('createMeal - Decoded signature:', decodedSignature);

    return {
      mealId: data.mealId,
      uploadSignature: decodedSignature,
    };
  }

  static async uploadToS3(
    uploadSignature: MealsService.UploadSignature,
    file: MealsService.FileToUpload,
  ): Promise<void> {
    console.log('uploadToS3 - Starting upload');
    console.log('uploadToS3 - Upload signature:', uploadSignature);
    console.log('uploadToS3 - File:', file);

    if (!uploadSignature) {
      throw new Error('uploadSignature is undefined');
    }

    if (!uploadSignature.fields) {
      throw new Error('uploadSignature.fields is undefined');
    }

    const formData = new FormData();

    // Add all fields from the signature
    Object.entries(uploadSignature.fields).forEach(([key, value]) => {
      console.log(`uploadToS3 - Adding field: ${key} = ${value}`);
      formData.append(key, value);
    });

    // Add the file last
    console.log('uploadToS3 - Adding file to FormData');
    formData.append('file', {
      uri: file.uri,
      type: file.type,
      name: file.name,
    } as any);

    console.log('uploadToS3 - Posting to S3:', uploadSignature.url);
    await axios.post(uploadSignature.url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('uploadToS3 - Upload successful');
  }

  static async getMealById(mealId: string): Promise<Meal> {
    const { data } = await this.client.get<{ meal: Meal }>(`/meals/${mealId}`);

    return {
      ...data.meal,
      createdAt: new Date(data.meal.createdAt),
      foods: data.meal.foods || [],
    };
  }
}

export namespace MealsService {
  export type GetMealsByDateResponse = {
    meals: Meal[];
  };

  export type CreateMealPayload = {
    file: {
      size: number;
      type: string;
    };
  };

  export type CreateMealResponse = {
    mealId: string;
    uploadSignature: UploadSignature;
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
