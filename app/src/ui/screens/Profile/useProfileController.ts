import { useAccount } from '@app/hooks/queries/useAccount';
import { Gender } from '@app/types/Gender';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const profileSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  birthDate: z.string()
    .min(1, 'Data de nascimento é obrigatória')
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Data inválida (use DD/MM/AAAA)'),
  height: z.string()
    .min(1, 'Altura é obrigatória')
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Altura inválida'),
  weight: z.string()
    .min(1, 'Peso é obrigatório')
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Peso inválido'),
  gender: z.nativeEnum(Gender, { required_error: 'Selecione um gênero' }),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export function useProfileController() {
  const { account } = useAccount();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      birthDate: '',
      height: '',
      weight: '',
      gender: undefined,
    },
  });

  useEffect(() => {
    if (account?.profile) {
      const birthDate = new Date(account.profile.birthDate);
      const formattedDate = birthDate.toLocaleDateString('pt-BR');

      form.reset({
        name: account.profile.name,
        birthDate: formattedDate,
        height: String(account.profile.height),
        weight: String(account.profile.weight),
        gender: account.profile.gender,
      });
    }
  }, [account]);

  const transformData = (data: ProfileFormData) => {
    // Convert DD/MM/YYYY to YYYY-MM-DD
    const [day, month, year] = data.birthDate.split('/');
    const birthDate = `${year}-${month}-${day}`;

    return {
      name: data.name,
      birthDate,
      height: Number(data.height),
      weight: Number(data.weight),
      gender: data.gender,
    };
  };

  return {
    ...form,
    transformData,
  };
}

