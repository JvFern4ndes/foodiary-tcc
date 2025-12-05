import { useUpdateGoals } from '@app/hooks/queries/useUpdateGoals';
import { AppStackNavigationProps } from '@app/navigation/AppStack';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@ui/components/AppText';
import { Button } from '@ui/components/Button';
import { FormGroup } from '@ui/components/FormGroup';
import { InputWithUnit } from '@ui/components/FormGroup/InputWithUnit';
import { theme } from '@ui/styles/theme';
import { ChevronLeftIcon } from 'lucide-react-native';
import { Controller } from 'react-hook-form';
import { ActivityIndicator, Alert, Platform, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import { useGoalsController } from './useGoalsController';

export function Goals() {
  const { top, bottom } = useSafeAreaInsets();
  const navigation = useNavigation<AppStackNavigationProps>();
  const { updateGoals, isUpdating } = useUpdateGoals();
  const { control, handleSubmit, transformData, formState: { errors }, isLoading } = useGoalsController();

  async function handleSave() {
    await handleSubmit(async (data) => {
      try {
        const transformedData = transformData(data);
        await updateGoals(transformedData);
        Alert.alert('Sucesso', 'Metas atualizadas com sucesso!');
      } catch (error: unknown) {
        let message = 'Erro desconhecido';

        if (error && typeof error === 'object' && 'response' in error) {
          const axiosError = error as { response?: { data?: { message?: string } } };
          message = axiosError.response?.data?.message || 'Erro ao atualizar metas';
        } else if (error instanceof Error) {
          message = error.message;
        }

        Alert.alert('Erro', message);
      }
    })();
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={[]}>
        <View style={[styles.header, { marginTop: top + (Platform.OS === 'android' ? 24 : 8) }]}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
          >
          <ChevronLeftIcon size={20} color={theme.colors.black[700]} />
        </TouchableOpacity>

        <AppText size="sm">Suas Metas</AppText>

          <View style={styles.iconButton} />
        </View>

        <View style={styles.loader}>
          <ActivityIndicator size="large" color={theme.colors.lime[700]} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={[styles.header, { marginTop: top + (Platform.OS === 'android' ? 24 : 8) }]}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
        >
          <ChevronLeftIcon size={20} color={theme.colors.black[700]} />
        </TouchableOpacity>

        <AppText size="sm">Suas Metas</AppText>

        <View style={styles.iconButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          <Controller
            control={control}
            name="calories"
            render={({ field }) => (
              <FormGroup label="Calorias" error={errors.calories?.message}>
                <InputWithUnit
                  placeholder="2000"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="numeric"
                  unit="kcal"
                />
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="carbohydrates"
            render={({ field }) => (
              <FormGroup label="Carboidratos" error={errors.carbohydrates?.message}>
                <InputWithUnit
                  placeholder="200"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="numeric"
                  unit="g"
                />
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="proteins"
            render={({ field }) => (
              <FormGroup label="Proteínas" error={errors.proteins?.message}>
                <InputWithUnit
                  placeholder="175"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="numeric"
                  unit="g"
                />
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="fats"
            render={({ field }) => (
              <FormGroup label="Gorduras" error={errors.fats?.message}>
                <InputWithUnit
                  placeholder="56"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="numeric"
                  unit="g"
                />
              </FormGroup>
            )}
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(bottom, 32) }]}>
        <View style={styles.footerButton}>
          <Button
            variant="soft"
            onPress={() => navigation.goBack()}
            disabled={isUpdating}
          >
            Cancelar
          </Button>
        </View>
        <View style={styles.footerButton}>
          <Button
            onPress={handleSave}
            disabled={isUpdating}
          >
            {isUpdating ? 'Salvando...' : 'Salvar'}
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

