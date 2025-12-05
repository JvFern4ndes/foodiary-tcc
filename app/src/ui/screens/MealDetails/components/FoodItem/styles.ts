import { theme } from '@ui/styles/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  withBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[400],
  },
});

