import { theme } from '@ui/styles/theme';
import { CameraIcon, LucideIcon, MicIcon } from 'lucide-react-native';
import { Platform, Pressable, View } from 'react-native';
import { AppText } from '../AppText';
import { styles } from './styles';

interface ICreateMealOptionsProps {
  disabled?: boolean;
  onPressAudio?: () => void;
  onPressPhoto?: () => void;
}

export function CreateMealOptions({ disabled = false, onPressAudio, onPressPhoto }: ICreateMealOptionsProps) {
  return (
    <View style={styles.container}>
      <OptionButton
        icon={MicIcon}
        label="Áudio"
        disabled={disabled}
        onPress={onPressAudio}
      />
      <OptionButton
        icon={CameraIcon}
        label="Foto"
        disabled={disabled}
        onPress={onPressPhoto}
      />
    </View>
  );
}

interface IOptionButtonProps {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  onPress?: () => void;
}

export function OptionButton({ icon: Icon, label, disabled, onPress }: IOptionButtonProps) {
  return (
    <View style={styles.buttonWrapper}>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        android_ripple={{ color: 'rgba(0, 0, 0, 0.1)' }}
        style={({ pressed }) => [
          styles.button,
          (disabled || (pressed && Platform.OS === 'ios')) && { opacity: 0.5 },
        ]}
      >
        <View style={styles.icon}>
          <Icon color={theme.colors.black[700]} size={24} />
        </View>

        <AppText weight="semiBold" style={styles.buttonLabel}>
          {label}
        </AppText>
      </Pressable>
    </View>
  );
}
