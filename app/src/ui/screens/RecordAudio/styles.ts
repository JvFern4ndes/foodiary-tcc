import { theme } from '@ui/styles/theme';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 0,
    height: 48,
  },
  headerButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    paddingHorizontal: 40,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    color: theme.colors.white,
  },
  permissionButton: {
    backgroundColor: theme.colors.lime[500],
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.black[700],
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 48,
  },
  visualizer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  micIconContainer: {
    width: 265,
    height: 265,
    borderRadius: 132.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  micIconContainerRecording: {
    // Animation container
  },
  pulseRing: {
    position: 'absolute',
    borderRadius: 1000,
    borderWidth: 2,
    borderColor: theme.colors.lime[500],
    opacity: 0.3,
  },
  pulseRing1: {
    width: 265,
    height: 265,
  },
  pulseRing2: {
    width: 227,
    height: 227,
  },
  pulseRing3: {
    width: 179,
    height: 179,
  },
  micIconInner: {
    width: 179,
    height: 179,
    borderRadius: 89.5,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micIconInnerRecording: {
    backgroundColor: theme.colors.lime[600],
  },
  micIconInnerPlaying: {
    backgroundColor: theme.colors.lime[700],
  },
  instructionText: {
    color: theme.colors.white,
    textAlign: 'center',
  },
  exampleText: {
    color: theme.colors.gray[400],
    textAlign: 'center',
    lineHeight: 20,
  },
  duration: {
    fontVariant: ['tabular-nums'],
    color: theme.colors.white,
  },
  controls: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  centerControls: {
    alignItems: 'center',
    gap: 16,
  },
  recordButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.lime[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlHint: {
    color: theme.colors.white,
    textAlign: 'center',
    lineHeight: 18,
  },
  stopButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.lime[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopButtonInner: {
    width: 16,
    height: 16,
    borderRadius: 2,
    backgroundColor: theme.colors.lime[500],
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.lime[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

