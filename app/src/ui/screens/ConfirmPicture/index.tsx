import { AppStackNavigationProps, AppStackRouteProps } from '@app/navigation/AppStack';
import { useNavigation, useRoute } from '@react-navigation/native';
import { theme } from '@ui/styles/theme';
import { CheckIcon, RotateCcwIcon, XIcon } from 'lucide-react-native';
import React from 'react';
import { Image, Pressable, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles';

export function ConfirmPicture() {
  const navigation = useNavigation<AppStackNavigationProps>();
  const route = useRoute<AppStackRouteProps<'ConfirmPicture'>>();
  const { photoUri } = route.params;

  function handleRetake() {
    navigation.goBack();
  }

  async function handleConfirm() {
    // Replace navigation stack to prevent going back to TakePicture/ConfirmPicture
    // This ensures the back button in MealDetails goes to Home
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Home' },
        { name: 'MealDetails', params: { mealId: 'uploading', photoUri } },
      ],
    });
  }

  function handleClose() {
    navigation.navigate('Home');
  }

  return (
    <View style={styles.container}>
      {/* Photo Preview */}
      <Image
        source={{ uri: photoUri }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Dark overlay */}
      <View style={styles.overlay} />

      <SafeAreaView style={styles.content} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
            <XIcon size={24} color={theme.colors.white} />
          </TouchableOpacity>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable style={styles.actionButton} onPress={handleRetake}>
            <View style={styles.actionButtonInner}>
              <RotateCcwIcon size={24} color={theme.colors.black[700]} />
            </View>
          </Pressable>

          <Pressable style={styles.confirmButton} onPress={handleConfirm}>
            <View style={styles.confirmButtonInner}>
              <CheckIcon size={32} color={theme.colors.black[700]} />
            </View>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

