export type Meal = {
  id: string;
  createdAt: Date;
  name: string;
  icon: string;
  status?: 'UPLOADING' | 'QUEUED' | 'PROCESSING' | 'SUCCESS' | 'FAILED';
  inputFileURL?: string;
  inputType?: 'AUDIO' | 'PICTURE';
  foods: {
    name: string;
    quantity: string;
    calories: number;
    proteins: number;
    carbohydrates: number;
    fats: number;
  }[];
}
