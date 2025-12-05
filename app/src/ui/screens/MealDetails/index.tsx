import { useCreateMeal } from '@app/hooks/mutations/useCreateMeal';
import { useMeal } from '@app/hooks/queries/useMeal';
import { AppStackNavigationProps, AppStackRouteProps } from '@app/navigation/AppStack';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@ui/components/AppText';
import { theme } from '@ui/styles/theme';
import { File } from 'expo-file-system';
import { ArrowLeftIcon, ScanSearchIcon } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ImageBackground, Pressable, ScrollView, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FoodItem } from './components/FoodItem';
import { MacroSummary } from './components/MacroSummary';
import { styles } from './styles';

export function MealDetails() {
  const { top } = useSafeAreaInsets();
  const navigation = useNavigation<AppStackNavigationProps>();
  const route = useRoute<AppStackRouteProps<'MealDetails'>>();
  const { mealId: initialMealId, photoUri, audioUri } = route.params;
  const [actualMealId, setActualMealId] = useState<string | null>(initialMealId === 'uploading' ? null : initialMealId);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'uploaded'>('idle');
  const { createMeal } = useCreateMeal();

  // Only fetch meal if we have a valid mealId
  const shouldFetchMeal = actualMealId !== null && actualMealId !== 'uploading';
  const { meal, isLoading, refetch } = useMeal(actualMealId || '', {
    enabled: shouldFetchMeal,
  });

  // Animation values for loading state
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const scanOpacity = useSharedValue(0.4);

  function handleGoBack() {
    navigation.goBack();
  }

  // Handle upload if photoUri or audioUri is provided
  useEffect(() => {
    async function handleUpload() {
      if (!photoUri && !audioUri) {return;}
      if (uploadStatus !== 'idle') {return;}

      setUploadStatus('uploading');

      try {
        let fileUri = photoUri || audioUri;
        const isAudio = !!audioUri;

        console.log('Starting upload for:', fileUri);
        console.log('Type of fileUri:', typeof fileUri);

        // Se fileUri for um objeto com propriedade 'url', extrair a URL
        if (fileUri && typeof fileUri === 'object' && 'url' in fileUri) {
          console.log('fileUri is an object, extracting url property');
          fileUri = (fileUri as any).url;
          console.log('Extracted URL:', fileUri);
        }

        if (!fileUri || typeof fileUri !== 'string') {
          throw new Error('Invalid file URI: ' + JSON.stringify(fileUri));
        }

        // Obter informações do arquivo usando a nova API File
        console.log('Creating File object for:', fileUri);
        const file = new File(fileUri);

        // Verificar se o arquivo existe (é uma propriedade, não um método)
        console.log('File exists:', file.exists);

        if (!file.exists) {
          throw new Error('File does not exist at path: ' + fileUri);
        }

        // Obter o tamanho do arquivo (é uma Promise)
        const fileSize = await file.size;
        console.log('File size:', fileSize);

        if (!fileSize || fileSize === 0) {
          throw new Error('File size is 0 or undefined');
        }

        const mealData = {
          file: {
            uri: fileUri,
            type: isAudio ? 'audio/m4a' : 'image/jpeg',
            name: isAudio ? `meal-${Date.now()}.m4a` : `meal-${Date.now()}.jpg`,
            size: fileSize,
          },
        };

        const result = await createMeal(mealData);
        console.log('Upload complete, mealId:', result.mealId);

        setActualMealId(result.mealId);
        setUploadStatus('uploaded');
      } catch (error) {
        console.error('Error uploading:', error);
        setUploadStatus('idle');
        Alert.alert(
          'Erro',
          'Não foi possível enviar. Tente novamente.',
          [{
            text: 'OK',
            onPress: () => navigation.navigate('Home'),
          }],
        );
      }
    }

    handleUpload();
  }, [photoUri, audioUri, uploadStatus]);

  // Poll for meal status updates if still processing
  useEffect(() => {
    // Don't poll if still uploading or no meal yet
    if (uploadStatus === 'uploading' || !actualMealId || !meal) {return;}

    // If meal is still processing or queued, poll for updates
    if (meal.status === 'PROCESSING' || meal.status === 'QUEUED' || meal.status === 'UPLOADING') {
      console.log(`Meal status: ${meal.status}, polling for updates...`);
      const interval = setInterval(() => {
        refetch();
      }, 3000); // Poll every 3 seconds

      return () => clearInterval(interval);
    }

    // If meal failed, show error (you could navigate to an error screen here)
    if (meal.status === 'FAILED') {
      console.log('Meal processing failed');
      // Could navigate to error screen or show alert
    }
  }, [meal, refetch, actualMealId, uploadStatus]);

  // Start animations when in loading state
  useEffect(() => {
    if (isLoading || !meal || !meal.foods || meal.foods.length === 0) {
      // Pulsing scale animation
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );

      // Rotating scan animation
      rotation.value = withRepeat(
        withTiming(360, { duration: 2000, easing: Easing.linear }),
        -1,
        false,
      );

      // Pulsing scan icon opacity
      scanOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    }
  }, [isLoading, meal]);

  const logoAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const scanAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
      opacity: scanOpacity.value,
    };
  });

  // Get status message
  const getStatusMessage = () => {
    if (uploadStatus === 'uploading') {
      return photoUri ? 'Enviando imagem...' : 'Enviando áudio...';
    }
    if (meal?.status === 'UPLOADING') {return 'Enviando...';}
    if (meal?.status === 'QUEUED') {return 'Na fila para processamento...';}
    if (meal?.status === 'PROCESSING') {return 'Analisando sua refeição...';}
    return 'Carregando...';
  };

  // Show loading if:
  // 1. Still uploading
  // 2. Initial loading after upload
  // 3. No meal data yet
  // 4. Meal doesn't have foods (still processing)
  const showLoading = uploadStatus === 'uploading' || !actualMealId || isLoading || !meal || !meal.foods || meal.foods.length === 0;

  if (showLoading) {
    return (
      <View style={styles.loadingContainer}>
        <SafeAreaView style={styles.loadingContent} edges={['top', 'bottom']}>
          {/* Animated Logo with Scan Effect */}
          <View style={styles.loadingLogoContainer}>
            {/* Rotating scan icon behind */}
            <Animated.View style={[styles.loadingScanIcon, scanAnimatedStyle]}>
              <ScanSearchIcon size={180} color={theme.colors.lime[500]} strokeWidth={1.5} />
            </Animated.View>

            {/* Main logo */}
            <Animated.View style={[styles.loadingLogo, logoAnimatedStyle]}>
              <AppText size="3xl" weight="semiBold" color={theme.colors.black[700]}>
                🍽️
              </AppText>
            </Animated.View>

            <AppText
              size="base"
              weight="regular"
              color={theme.colors.black[700]}
              style={styles.loadingStatusText}
            >
              {getStatusMessage()}
            </AppText>
          </View>

          {/* Foodiary Logo Text */}
          <View style={styles.loadingBrandContainer}>
            <AppText size="lg" weight="semiBold" color={theme.colors.black[700]}>
              Foodiary
            </AppText>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const summary = meal.foods.reduce(
    (acc, food) => ({
      calories: acc.calories + Math.floor(food.calories),
      proteins: acc.proteins + Math.floor(food.proteins),
      carbohydrates: acc.carbohydrates + Math.floor(food.carbohydrates),
      fats: acc.fats + Math.floor(food.fats),
    }),
    { calories: 0, proteins: 0, carbohydrates: 0, fats: 0 },
  );

  const hasImage = meal.inputType === 'PICTURE' && meal.inputFileURL;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Image (only if PICTURE type) */}
        {hasImage ? (
          <View style={styles.imageContainer}>
            <ImageBackground
              source={{ uri: meal.inputFileURL }}
              style={[styles.imageBackground, { paddingTop: top }]}
              resizeMode="cover"
            >
              <View style={styles.imageOverlay} />
              <View style={styles.headerContent}>
                <Pressable onPress={handleGoBack} style={styles.backButton}>
                  <ArrowLeftIcon size={24} color={theme.colors.white} />
                </Pressable>
              </View>
            </ImageBackground>

            {/* Macro Summary overlaying the image */}
            <View style={styles.macroSummaryOverlay}>
              <MacroSummary
                calories={summary.calories}
                proteins={summary.proteins}
                carbohydrates={summary.carbohydrates}
                fats={summary.fats}
                hasImage={true}
              />
            </View>
          </View>
        ) : (
          <>
            {/* Header for non-picture meals */}
            <View style={[styles.headerNoPictureContainer, { paddingTop: top }]}>
              <View style={styles.headerNoPicture}>
                <Pressable onPress={handleGoBack} style={styles.backButtonNoPicture}>
                  <ArrowLeftIcon size={24} color={theme.colors.white} />
                </Pressable>
                <View style={styles.headerNoPictureContent}>
                  <AppText color={theme.colors.white} weight="semiBold" size="base">
                    Macros Totais
                  </AppText>
                  <View style={styles.caloriesHeaderContainer}>
                    <AppText color={theme.colors.white} size="sm">
                      Calorias
                    </AppText>
                    <AppText color={theme.colors.white} weight="semiBold" size="base">
                      {summary.calories}kcal
                    </AppText>
                  </View>
                </View>
              </View>
            </View>

            {/* Macro Summary without image */}
            <MacroSummary
              calories={summary.calories}
              proteins={summary.proteins}
              carbohydrates={summary.carbohydrates}
              fats={summary.fats}
              hasImage={false}
            />
          </>
        )}

        {/* Meal Name */}
        <View style={styles.mealNameContainer}>
          <AppText size="2xl" weight="semiBold" color={theme.colors.black[700]}>
            {meal.name}
          </AppText>
        </View>

        {/* Foods List */}
        <View style={styles.section}>
          <AppText size="base" weight="regular" color={theme.colors.gray[700]} style={styles.sectionTitle}>
            Items
          </AppText>
          <View style={styles.foodsList}>
            {meal.foods.map((food, index) => (
              <FoodItem
                key={`${food.name}-${index}`}
                food={food}
                isLast={index === meal.foods.length - 1}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function formatTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}h${minutes}`;
}

