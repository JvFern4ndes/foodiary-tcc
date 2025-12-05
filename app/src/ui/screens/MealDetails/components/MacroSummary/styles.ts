import { theme } from '@ui/styles/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  containerWithImage: {
    overflow: 'hidden',
  },
  headerWithImage: {
    backgroundColor: theme.colors.black[800],
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bodyWithImage: {
    backgroundColor: theme.colors.white,
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 16,
  },
  containerNoImage: {
    backgroundColor: theme.colors.white,
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 16,
  },
  caloriesContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  macroItem: {
    flex: 1,
    gap: 4,
  },
  progressBar: {
    flexDirection: 'row',
    height: 4,
    overflow: 'hidden',
  },
  progressSegment: {
    height: '100%',
  },
  progressSegmentFirst: {
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
  },
  progressSegmentLast: {
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
});

