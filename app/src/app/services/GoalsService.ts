import { Service } from './Service';

export class GoalsService extends Service {
  static async update(payload: GoalsService.UpdatePayload): Promise<void> {
    const { data } = await GoalsService.client.put<void>('/goals', payload);
    return data;
  }
}

export namespace GoalsService {
  export type UpdatePayload = {
    calories: number;
    proteins: number;
    carbohydrates: number;
    fats: number;
  };
}

