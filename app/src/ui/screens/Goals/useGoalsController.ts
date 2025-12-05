import { useGoals } from '@app/hooks/queries/useGoals';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const goalsSchema = z.object({
  calories: z.string().min(1, 'Calorias é obrigatório'),
  proteins: z.string().min(1, 'Proteínas é obrigatório'),
  carbohydrates: z.string().min(1, 'Carboidratos é obrigatório'),
  fats: z.string().min(1, 'Gorduras é obrigatório'),
});

type GoalsSchema = z.infer<typeof goalsSchema>;

export function useGoalsController() {
  const { goals, isLoading } = useGoals();

  const { control, handleSubmit, formState, reset } = useForm<GoalsSchema>({
    resolver: zodResolver(goalsSchema),
    defaultValues: {
      calories: '',
      proteins: '',
      carbohydrates: '',
      fats: '',
    },
  });

  useEffect(() => {
    if (goals) {
      reset({
        calories: String(goals.calories),
        proteins: String(goals.proteins),
        carbohydrates: String(goals.carbohydrates),
        fats: String(goals.fats),
      });
    }
  }, [goals, reset]);

  function transformData(data: GoalsSchema) {
    return {
      calories: Number(data.calories),
      proteins: Number(data.proteins),
      carbohydrates: Number(data.carbohydrates),
      fats: Number(data.fats),
    };
  }

  return {
    control,
    handleSubmit,
    formState,
    transformData,
    isLoading,
  };
}

