import { StyleSheet } from 'react-native';
import { theme } from '@ui/styles/theme';

export const styles = StyleSheet.create({
  avatar: {
    backgroundColor: theme.colors.gray[300],
  },
  placeholder: {
    backgroundColor: theme.colors.lime['700/10'],
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    textAlign: 'center',
  },
});

