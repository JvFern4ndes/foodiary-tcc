import { useCreateMeal } from '@app/hooks/mutations/useCreateMeal';
import { AppStackNavigationProps, AppStackRouteProps } from '@app/navigation/AppStack';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppText } from '@ui/components/AppText';
import { theme } from '@ui/styles/theme';
import { File } from 'expo-file-system';
import { ScanSearchIcon } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Alert, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles';

export function LoadingMeal() {
  const navigation = useNavigation<AppStackNavigationProps>();
  const route = useRoute<AppStackRouteProps<'LoadingMeal'>>();
  const { photoUri, mealId, isAudio } = route.params;
  const { createMeal } = useCreateMeal();

  // Animation values
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const scanOpacity = useSharedValue(0.4);

  useEffect(() => {
    // Start animations
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );

    rotation.value = withRepeat(
      withTiming(360, { duration: 2000, easing: Easing.linear }),
      -1,
      false,
    );

    scanOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.4, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );

    // If coming from audio recording, we already have the mealId
    if (isAudio && mealId) {
      // Navigate to MealDetails after showing splash for a moment
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [
            { name: 'Home' },
            { name: 'MealDetails', params: { mealId } },
          ],
        });
      }, 2000); // Show splash for 2 seconds
    } else {
      // Start upload process for image
      uploadMeal();
    }
  }, []);

  async function uploadMeal() {
    try {
      console.log('Getting file info for:', photoUri);

      // Use new File API from expo-file-system v54
      const file = new File(photoUri);
      const fileSize = await file.size;

      console.log('File size:', fileSize);

      const mealData = {
        file: {
          uri: photoUri,
          type: 'image/jpeg',
          name: `meal-${Date.now()}.jpg`,
          size: fileSize,
        },
      };

      console.log('Creating meal with data:', JSON.stringify(mealData, null, 2));

      const result = await createMeal(mealData);

      console.log('Meal created successfully, result:', result);

      // Navigate to MealDetails with the created meal ID
      navigation.reset({
        index: 0,
        routes: [
          { name: 'Home' },
          { name: 'MealDetails', params: { mealId: result.mealId } },
        ],
      });
    } catch (error) {
      console.error('Error uploading meal:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      Alert.alert(
        'Erro',
        'Não foi possível enviar a foto. Tente novamente.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    }
  }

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

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.content} edges={['top', 'bottom']}>
        {/* Animated Logo with Scan Effect */}
        <View style={styles.logoContainer}>
          {/* Rotating scan icon behind */}
          <Animated.View style={[styles.scanIcon, scanAnimatedStyle]}>
            <ScanSearchIcon size={180} color={theme.colors.lime[500]} strokeWidth={1.5} />
          </Animated.View>

          {/* Main logo */}
          <Animated.View style={[styles.logo, logoAnimatedStyle]}>
            <AppText size="3xl" weight="semiBold" color={theme.colors.black[700]}>
              🍽️
            </AppText>
          </Animated.View>

          <AppText size="base" weight="regular" color={theme.colors.black[700]} style={styles.loadingText}>
            {isAudio ? 'Processando seu áudio...' : 'Analisando sua refeição...'}
          </AppText>
        </View>

        {/* Foodiary Logo Text */}
        <View style={styles.brandContainer}>
          <AppText size="lg" weight="semiBold" color={theme.colors.black[700]}>
            Foodiary
          </AppText>
        </View>
      </SafeAreaView>
    </View>
  );
}
