import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { theme } from '@ui/styles/theme';
import { CameraIcon, MicIcon } from 'lucide-react-native';
import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { Alert, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../AppText';
import { styles } from './styles';

export interface ICreateMealBottomSheet {
  open: () => void;
  close: () => void;
}

interface ICreateMealBottomSheetProps {
  onSelectPhoto: () => void;
  onSelectAudio: () => void;
}

export const CreateMealBottomSheet = forwardRef<ICreateMealBottomSheet, ICreateMealBottomSheetProps>(
  ({ onSelectPhoto, onSelectAudio }, ref) => {
    const bottomSheetModalRef = useRef<BottomSheetModal>(null);
    const { bottom } = useSafeAreaInsets();

    const open = useCallback(() => {
      bottomSheetModalRef.current?.present();
    }, []);

    const close = useCallback(() => {
      bottomSheetModalRef.current?.dismiss();
    }, []);

    useImperativeHandle(ref, () => ({
      open,
      close,
    }));

    const handleSelectPhoto = useCallback(() => {
      close();
      setTimeout(() => {
        onSelectPhoto();
      }, 300);
    }, [close, onSelectPhoto]);

    const handleSelectAudio = useCallback(() => {
      close();
      setTimeout(() => {
        onSelectAudio();
      }, 300);
    }, [close, onSelectAudio]);

    return (
      <BottomSheetModal
        ref={bottomSheetModalRef}
        enablePanDownToClose
        enableDynamicSizing
      >
        <BottomSheetView style={[styles.container, { paddingBottom: bottom + 20 }]}>
          <AppText size="2xl" weight="semiBold" style={styles.heading}>
            Adicionar Refeição
          </AppText>

          <AppText size="sm" style={styles.subtitle}>
            Escolha como deseja registrar sua refeição
          </AppText>

          <View style={styles.options}>
            <OptionButton
              icon={CameraIcon}
              label="Tirar Foto"
              description="Capture uma foto da refeição"
              onPress={handleSelectPhoto}
            />
            <OptionButton
              icon={MicIcon}
              label="Gravar Áudio"
              description="Descreva sua refeição por voz"
              onPress={handleSelectAudio}
            />
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

CreateMealBottomSheet.displayName = 'CreateMealBottomSheet';

interface IOptionButtonProps {
  icon: typeof CameraIcon;
  label: string;
  description: string;
  onPress: () => void;
}

function OptionButton({ icon: Icon, label, description, onPress }: IOptionButtonProps) {
  return (
    <View style={styles.optionWrapper}>
      <Pressable
        android_ripple={{ color: 'rgba(0, 0, 0, 0.05)' }}
        style={({ pressed }) => [
          styles.option,
          pressed && Platform.OS === 'ios' && { opacity: 0.7 },
        ]}
        onPress={onPress}
      >
        <View style={styles.iconContainer}>
          <Icon color={theme.colors.black[700]} size={28} />
        </View>
        <View style={styles.optionContent}>
          <AppText weight="semiBold" size="base">
            {label}
          </AppText>
          <AppText size="sm" style={styles.optionDescription}>
            {description}
          </AppText>
        </View>
      </Pressable>
    </View>
  );
}

