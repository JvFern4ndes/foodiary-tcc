import { View } from 'react-native';
import { AppText } from '../AppText';
import { Input, IInputProps } from '../Input';
import { theme } from '@ui/styles/theme';
import { styles } from './styles';

interface IInputWithUnitProps extends IInputProps {
  unit: string;
}

export function InputWithUnit({ unit, ...inputProps }: IInputWithUnitProps) {
  return (
    <View style={styles.inputWithUnit}>
      <View style={styles.inputWrapper}>
        <Input {...inputProps} />
      </View>
      <View style={styles.unitContainer}>
        <AppText color={theme.colors.gray[700]}>{unit}</AppText>
      </View>
    </View>
  );
}

