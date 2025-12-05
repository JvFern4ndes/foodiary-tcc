import { AppStackNavigationProps } from '@app/navigation/AppStack';
import { useNavigation } from '@react-navigation/native';
import { theme } from '@ui/styles/theme';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { CameraIcon, FlipHorizontal2Icon, XIcon } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles';

export function TakePicture() {
  const navigation = useNavigation<AppStackNavigationProps>();
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.lime[700]} />
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Precisamos de permissão para acessar a câmera
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Permitir</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  async function takePicture() {
    if (!cameraRef.current || isCapturing) {
      console.log('Camera ref not available or already capturing');
      return;
    }

    setIsCapturing(true);

    try {
      console.log('Taking picture...');
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });

      console.log('Photo result:', photo);

      if (!photo || !photo.uri) {
        console.log('No photo or uri returned');
        Alert.alert('Erro', 'Não foi possível capturar a foto. Tente novamente.');
        setIsCapturing(false);
        return;
      }

      console.log('Navigating to confirm with uri:', photo.uri);
      // Navigate to confirm screen
      navigation.navigate('ConfirmPicture', { photoUri: photo.uri });
      setIsCapturing(false);
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Erro', 'Não foi possível tirar a foto. Tente novamente.');
      setIsCapturing(false);
    }
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
        <SafeAreaView style={styles.cameraContent} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => navigation.goBack()}
              disabled={isCapturing}
            >
              <XIcon size={24} color={theme.colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.flipButton}
              onPress={toggleCameraFacing}
              disabled={isCapturing}
            >
              <FlipHorizontal2Icon size={32} color={theme.colors.white} />
            </TouchableOpacity>

            <Pressable
              style={[styles.captureButton, isCapturing && styles.captureButtonDisabled]}
              onPress={takePicture}
              disabled={isCapturing}
            >
              {isCapturing ? (
                <ActivityIndicator size="large" color={theme.colors.lime[500]} />
              ) : (
                <View style={styles.captureButtonInner}>
                  <CameraIcon size={32} color={theme.colors.black[700]} />
                </View>
              )}
            </Pressable>

            <View style={styles.flipButton} />
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

