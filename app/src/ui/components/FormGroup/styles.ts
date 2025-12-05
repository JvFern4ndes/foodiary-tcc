import { StyleSheet } from 'react-native';
import { theme } from '@ui/styles/theme';

export const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  inputWithUnit: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  inputWrapper: {
    flex: 1,
  },
  unitContainer: {
    backgroundColor: theme.colors.gray[100],
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
