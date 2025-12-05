import { useAuth } from '@app/contexts/AuthContext/useAuth';
import { useAccount } from '@app/hooks/queries/useAccount';
import { useUpdateProfile } from '@app/hooks/queries/useUpdateProfile';
import { useUpdateProfilePhoto } from '@app/hooks/mutations/useUpdateProfilePhoto';
import { AppStackNavigationProps } from '@app/navigation/AppStack';
import { Gender } from '@app/types/Gender';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@ui/components/AppText';
import { Avatar } from '@ui/components/Avatar';
import { Button } from '@ui/components/Button';
import { FormGroup } from '@ui/components/FormGroup';
import { InputWithUnit } from '@ui/components/FormGroup/InputWithUnit';
import { Input } from '@ui/components/Input';
import { RadioGroup, RadioGroupIcon, RadioGroupItem, RadioGroupLabel } from '@ui/components/RadioGroup';
import { theme } from '@ui/styles/theme';
import { CalendarIcon, CameraIcon, ChevronLeftIcon, LogOutIcon } from 'lucide-react-native';
import { Controller } from 'react-hook-form';
import { ActivityIndicator, Alert, Platform, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { formatBirthDate } from './formatters';
import { styles } from './styles';
import { useProfileController } from './useProfileController';

export function Profile() {
  const { top, bottom } = useSafeAreaInsets();
  const navigation = useNavigation<AppStackNavigationProps>();
  const { signOut } = useAuth();
  const { account, loadAccount } = useAccount();
  const { updateProfile, isUpdating } = useUpdateProfile();
  const { updateProfilePhoto, isUpdating: isUploadingPhoto } = useUpdateProfilePhoto();
  const { control, handleSubmit, transformData, formState: { errors } } = useProfileController();
  const [isRefreshing, setIsRefreshing] = useState(false);

  async function handleSave() {
    await handleSubmit(async (data) => {
      try {
        console.log('handleSave', data);
        const transformedData = transformData(data);
        console.log('transformedData', transformedData);
        await updateProfile(transformedData);
        Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      } catch (error: unknown) {
        let message = 'Erro desconhecido';

        if (error && typeof error === 'object' && 'response' in error) {
          const axiosError = error as { response?: { data?: { message?: string } } };
          message = axiosError.response?.data?.message || 'Erro ao atualizar perfil';
        } else if (error instanceof Error) {
          message = error.message;
        }

        Alert.alert('Erro', message);
      }
    })();
  }

  function handleSignOut() {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: signOut },
      ],
    );
  }

  async function handleChangePhoto() {
    Alert.alert(
      'Alterar Foto',
      'Escolha uma opção',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Tirar Foto',
          onPress: handleTakePhoto,
        },
        {
          text: 'Escolher da Galeria',
          onPress: handlePickFromGallery,
        },
      ],
      { cancelable: true },
    );
  }

  async function handleTakePhoto() {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos de permissão para acessar a câmera.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadPhoto(result.assets[0]);
      }
    } catch (error) {
      console.error('Erro ao tirar foto:', error);
      Alert.alert('Erro', 'Não foi possível tirar a foto.');
    }
  }

  async function handlePickFromGallery() {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Precisamos de permissão para acessar suas fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadPhoto(result.assets[0]);
      }
    } catch (error) {
      console.error('Erro ao selecionar foto:', error);
      Alert.alert('Erro', 'Não foi possível selecionar a foto.');
    }
  }

  async function uploadPhoto(asset: ImagePicker.ImagePickerAsset) {
    try {
      await updateProfilePhoto({
        file: {
          uri: asset.uri,
          type: 'image/jpeg',
          name: `profile-${Date.now()}.jpg`,
          size: asset.fileSize || 0,
        },
      });

      Alert.alert('Sucesso', 'Foto atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload da foto:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a foto. Tente novamente.');
    }
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    await loadAccount();
    setIsRefreshing(false);
  }

  if (!account) {
    return null;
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

        <AppText size="sm">Perfil</AppText>

        <TouchableOpacity style={styles.iconButton} onPress={handleSignOut}>
          <LogOutIcon size={20} color={theme.colors.black[700]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.lime[700]}
            colors={[theme.colors.lime[700]]}
          />
        }
      >
        <View style={styles.avatarContainer}>
          <View style={styles.avatarWrapper}>
            <Avatar
              photoURL={account.profile.photoURL}
              name={account.profile.name}
              size={80}
            />
            {isUploadingPhoto && (
              <View style={styles.avatarLoading}>
                <ActivityIndicator size="large" color={theme.colors.white} />
              </View>
            )}
          </View>
          <TouchableOpacity
            style={styles.changePhotoButton}
            onPress={handleChangePhoto}
            disabled={isUploadingPhoto}
          >
            <CameraIcon size={16} color={theme.colors.lime[700]} />
            <AppText size="sm" weight="medium" color={theme.colors.lime[700]}>
              Alterar Foto
            </AppText>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <FormGroup label="Nome" error={errors.name?.message}>
                <Input
                  placeholder="Seu nome"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="birthDate"
            render={({ field }) => (
              <FormGroup label="Data de Nascimento" error={errors.birthDate?.message}>
                <View style={styles.dateInputContainer}>
                  <Input
                    placeholder="DD/MM/AAAA"
                    value={field.value}
                    onChangeText={(text) => field.onChange(formatBirthDate(text))}
                    onBlur={field.onBlur}
                    keyboardType="numeric"
                    maxLength={10}
                    style={styles.dateInput}
                  />
                  <View style={styles.calendarIcon}>
                    <CalendarIcon size={20} color={theme.colors.black[700]} />
                  </View>
                </View>
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="height"
            render={({ field }) => (
              <FormGroup label="Altura" error={errors.height?.message}>
                <InputWithUnit
                  placeholder="175"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="numeric"
                  unit="cm"
                />
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="weight"
            render={({ field }) => (
              <FormGroup label="Peso" error={errors.weight?.message}>
                <InputWithUnit
                  placeholder="80"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  keyboardType="numeric"
                  unit="kg"
                />
              </FormGroup>
            )}
          />

          <View style={styles.genderContainer}>
            <AppText size="sm" weight="medium">Sexo</AppText>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <RadioGroup
                  orientation="horizontal"
                  value={field.value ?? null}
                  onChangeValue={field.onChange}
                  error={!!errors.gender}
                >
                  <RadioGroupItem value={Gender.MALE}>
                    <RadioGroupIcon>🧔</RadioGroupIcon>
                    <RadioGroupLabel>Masculino</RadioGroupLabel>
                  </RadioGroupItem>
                  <RadioGroupItem value={Gender.FEMALE}>
                    <RadioGroupIcon>👩‍🦰</RadioGroupIcon>
                    <RadioGroupLabel>Feminino</RadioGroupLabel>
                  </RadioGroupItem>
                </RadioGroup>
              )}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(bottom, 32) }]}>
        <Button
          onPress={handleSave}
          disabled={isUpdating}
        >
          {isUpdating ? 'Salvando...' : 'Salvar'}
        </Button>
      </View>
    </SafeAreaView>
  );
}

