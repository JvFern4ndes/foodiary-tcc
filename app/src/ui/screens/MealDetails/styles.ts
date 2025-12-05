import { theme } from '@ui/styles/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: theme.colors.lime[500],
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingLogoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    zIndex: 10,
  },
  loadingScanIcon: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.3,
  },
  loadingLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.black[900],
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  loadingStatusText: {
    marginTop: 8,
    paddingHorizontal: 32,
    textAlign: 'center',
  },
  loadingBrandContainer: {
    position: 'absolute',
    bottom: 87,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  imageContainer: {
    width: '100%',
    height: 340,
    position: 'relative',
  },
  imageBackground: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
  },
  macroSummaryOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  headerNoPictureContainer: {
    backgroundColor: theme.colors.black[800],
  },
  headerNoPicture: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.black[800],
    gap: 12,
  },
  backButtonNoPicture: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerNoPictureContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  caloriesHeaderContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  mealNameContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 8,
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  foodsList: {
    gap: 0,
  },
});

