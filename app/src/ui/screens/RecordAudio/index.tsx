import { useCreateMeal } from '@app/hooks/mutations/useCreateMeal';
import { AppStackNavigationProps } from '@app/navigation/AppStack';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@ui/components/AppText';
import { theme } from '@ui/styles/theme';
import { RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { MicIcon, PauseIcon, PlayIcon, SendIcon, Trash2Icon, XIcon } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, PermissionsAndroid, Platform, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles';

export function RecordAudio() {
  const navigation = useNavigation<AppStackNavigationProps>();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [isAudioModeSet, setIsAudioModeSet] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const { createMeal, isCreating } = useCreateMeal();

  const audioPlayer = useAudioPlayer(recordingUri || '', { updateInterval: 100 });

  const isRecording = recorderState.isRecording;

  // Configurar modo de áudio e verificar/solicitar permissões
  useEffect(() => {
    async function setupAudioMode() {
      try {
        console.log('Setting up audio mode...');

        // Primeiro configura o modo de áudio
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
        console.log('Audio mode configured successfully');
        setIsAudioModeSet(true);

        // Solicitar permissão no Android
        if (Platform.OS === 'android') {
          const granted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          );

          if (granted) {
            console.log('Permission already granted');
            // Preparar o gravador
            try {
              await audioRecorder.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
              console.log('Audio recorder prepared successfully');
              setPermissionGranted(true);
            } catch (prepError) {
              console.log('Error preparing recorder:', prepError);
              setPermissionGranted(false);
            }
          } else {
            console.log('Permission not granted yet');
            setPermissionGranted(false);
          }
        } else {
          // Para iOS, tenta preparar o gravador (isso solicita permissões)
          try {
            await audioRecorder.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
            console.log('Audio recorder prepared successfully');
            setPermissionGranted(true);
          } catch (permError) {
            console.log('Permission not granted yet:', permError);
            setPermissionGranted(false);
          }
        }
      } catch (error) {
        console.error('Error setting audio mode:', error);
        setIsAudioModeSet(false);
        setPermissionGranted(false);
      }
    }

    setupAudioMode();
  }, [audioRecorder]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Monitorar estado do player
  useEffect(() => {
    if (audioPlayer.playing !== isPlaying) {
      setIsPlaying(audioPlayer.playing);
    }
  }, [audioPlayer.playing]);

  // Parar reprodução quando terminar
  useEffect(() => {
    if (audioPlayer.currentTime >= audioPlayer.duration && audioPlayer.duration > 0) {
      setIsPlaying(false);
    }
  }, [audioPlayer.currentTime, audioPlayer.duration]);

  async function startRecording() {
    if (!isAudioModeSet) {
      Alert.alert('Aguarde', 'Configurando modo de áudio...');
      return;
    }

    try {
      await audioRecorder.record();
      setDuration(0);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Erro', 'Não foi possível iniciar a gravação. Verifique as permissões do microfone.');
    }
  }

  async function stopRecording() {
    try {
      const result = await audioRecorder.stop();

      console.log('Recording stopped, result:', result);
      console.log('Recorder state URI:', recorderState.uri);
      console.log('Recorder URI:', audioRecorder.uri);

      // Preferir o audioRecorder.uri que tem o protocolo file:// correto
      let finalUri: string | null = null;

      // Primeiro tenta audioRecorder.uri que tem o formato correto file://
      if (audioRecorder.uri) {
        if (typeof audioRecorder.uri === 'string') {
          finalUri = audioRecorder.uri;
        } else if (typeof audioRecorder.uri === 'object' && 'url' in audioRecorder.uri) {
          finalUri = audioRecorder.uri.url;
        }
      }

      // Se não encontrou, tenta o resultado direto
      if (!finalUri) {
        if (typeof result === 'string') {
          finalUri = result;
        } else if (result && typeof result === 'object' && 'url' in result) {
          // Se o resultado tem 'url' sem file://, adicionar
          const url = result.url;
          finalUri = url.startsWith('file://') ? url : `file://${url}`;
        }
      }

      // Se ainda não encontrou, tenta recorderState.uri
      if (!finalUri && recorderState.uri) {
        if (typeof recorderState.uri === 'string') {
          finalUri = recorderState.uri;
        } else if (typeof recorderState.uri === 'object' && 'url' in recorderState.uri) {
          const url = recorderState.uri.url;
          finalUri = url.startsWith('file://') ? url : `file://${url}`;
        }
      }

      console.log('Final URI:', finalUri);

      if (finalUri) {
        setRecordingUri(finalUri);
      } else {
        console.log('No URI found after recording');
        Alert.alert('Erro', 'Não foi possível obter o URI da gravação');
      }
    } catch (err) {
      console.error('Failed to stop recording', err);
      Alert.alert('Erro', 'Não foi possível parar a gravação');
    }
  }

  async function deleteRecording() {
    try {
      // Parar reprodução se estiver tocando
      if (isPlaying) {
        audioPlayer.pause();
        setIsPlaying(false);
      }

      // Resetar estados
      setRecordingUri(null);
      setDuration(0);

      // Preparar o gravador novamente para permitir nova gravação
      await audioRecorder.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
    } catch (error) {
      console.error('Error deleting recording:', error);
      Alert.alert('Erro', 'Não foi possível resetar o gravador');
    }
  }

  async function togglePlayback() {
    if (!recordingUri) {return;}

    try {
      if (isPlaying) {
        audioPlayer.pause();
        setIsPlaying(false);
      } else {
        // Se terminou, reiniciar do início
        if (audioPlayer.currentTime >= audioPlayer.duration && audioPlayer.duration > 0) {
          audioPlayer.seekTo(0);
        }
        audioPlayer.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error playing audio:', error);
      Alert.alert('Erro', 'Não foi possível reproduzir o áudio');
    }
  }

  async function requestPermission() {
    try {
      console.log('Requesting audio permission...');

      // Configura o modo de áudio se ainda não estiver configurado
      if (!isAudioModeSet) {
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });
        setIsAudioModeSet(true);
        console.log('Audio mode set in requestPermission');
      }

      if (Platform.OS === 'android') {
        // Solicitar permissão no Android
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Permissão para Gravação de Áudio',
            message: 'Este aplicativo precisa de acesso ao microfone para gravar descrições de refeições.',
            buttonNeutral: 'Perguntar Depois',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          },
        );

        console.log('Permission result:', granted);

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Permission granted, preparing recorder...');

          // Permissão concedida, preparar o gravador
          await audioRecorder.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
          console.log('Audio recorder prepared successfully');
          setPermissionGranted(true);
        } else {
          console.log('Permission denied');
          setPermissionGranted(false);

          Alert.alert(
            'Permissão Negada',
            'Para gravar áudio, precisamos da sua permissão. Por favor, permita o acesso ao microfone nas configurações.',
            [
              {
                text: 'Configurações',
                onPress: () => {
                  Alert.alert('Info', 'Vá em Configurações > Apps > Foodiary > Permissões e habilite o Microfone');
                },
              },
              { text: 'Tentar Novamente', onPress: requestPermission },
              { text: 'Cancelar', style: 'cancel' },
            ],
          );
        }
      } else {
        // Para iOS, prepara o gravador (isso solicita a permissão)
        await audioRecorder.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
        console.log('Audio recorder prepared successfully');
        setPermissionGranted(true);
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      setPermissionGranted(false);

      Alert.alert(
        'Erro',
        'Não foi possível solicitar a permissão. Erro: ' + (error instanceof Error ? error.message : String(error)),
        [
          { text: 'Tentar Novamente', onPress: requestPermission },
          { text: 'Cancelar', style: 'cancel' },
        ],
      );
    }
  }

  async function sendRecording() {
    if (!recordingUri) {return;}

    console.log('Sending recording with URI:', recordingUri);
    console.log('URI type:', typeof recordingUri);

    // Reset navigation stack to prevent going back to RecordAudio
    // This ensures the back button in MealDetails goes to Home
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Home' },
        { name: 'MealDetails', params: { mealId: 'uploading', audioUri: recordingUri } },
      ],
    });
  }

  function formatDuration(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  if (!permissionGranted) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <XIcon size={24} color={theme.colors.white} />
          </TouchableOpacity>
          <View style={styles.headerButton} />
        </View>

        <View style={styles.permissionContainer}>
          <MicIcon size={64} color={theme.colors.gray[400]} />
          <Text style={styles.permissionText}>
            Precisamos de permissão para acessar o microfone
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Permitir</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
          disabled={isRecording || isCreating}
        >
          <XIcon size={24} color={theme.colors.white} />
        </TouchableOpacity>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.content}>
        <View style={styles.visualizer}>
          <View style={[
            styles.micIconContainer,
            (isRecording || isPlaying) && styles.micIconContainerRecording,
          ]}>
            {(isRecording || isPlaying) && (
              <>
                <View style={[styles.pulseRing, styles.pulseRing1]} />
                <View style={[styles.pulseRing, styles.pulseRing2]} />
                <View style={[styles.pulseRing, styles.pulseRing3]} />
              </>
            )}
            <View style={[
              styles.micIconInner,
              isRecording && styles.micIconInnerRecording,
              isPlaying && styles.micIconInnerPlaying,
            ]}>
              {isPlaying ? (
                <PlayIcon size={64} color={theme.colors.white} />
              ) : (
                <MicIcon size={64} color={theme.colors.white} />
              )}
            </View>
          </View>

          <AppText size="sm" weight="medium" style={styles.instructionText}>
            {!recordingUri && !isRecording && 'Tente dizer algo como:'}
            {isRecording && 'Gravando...'}
            {recordingUri && !isRecording && !isPlaying && 'Gravação concluída'}
            {isPlaying && 'Reproduzindo...'}
          </AppText>

          {!recordingUri && !isRecording && (
            <AppText size="sm" style={styles.exampleText}>
              100g de Arroz, 2 Ovos e{'\n'}100g de Salada
            </AppText>
          )}

          {!isRecording && (
            <AppText size="2xl" weight="semiBold" style={styles.duration}>
              {formatDuration(duration)}
            </AppText>
          )}
        </View>

        <View style={styles.controls}>
          {!recordingUri && !isRecording && (
            <View style={styles.centerControls}>
              <Pressable
                style={styles.recordButton}
                onPress={startRecording}
                disabled={isCreating}
              >
                <MicIcon size={24} color={theme.colors.lime[500]} />
              </Pressable>
              <AppText size="sm" style={styles.controlHint}>
                Clique no microfone{'\n'}para começar a gravar
              </AppText>
            </View>
          )}

          {isRecording && (
            <View style={styles.centerControls}>
              <Pressable
                style={styles.stopButton}
                onPress={stopRecording}
              >
                <View style={styles.stopButtonInner} />
              </Pressable>
            </View>
          )}

          {recordingUri && !isRecording && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={deleteRecording}
                disabled={isCreating}
              >
                <Trash2Icon size={24} color={theme.colors.white} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={togglePlayback}
                disabled={isCreating}
              >
                {isPlaying ? (
                  <PauseIcon size={24} color={theme.colors.white} />
                ) : (
                  <PlayIcon size={24} color={theme.colors.white} />
                )}
              </TouchableOpacity>

              <Pressable
                style={[styles.sendButton, isCreating && styles.sendButtonDisabled]}
                onPress={sendRecording}
                disabled={isCreating}
              >
                {isCreating ? (
                  <ActivityIndicator size="small" color={theme.colors.black[700]} />
                ) : (
                  <View style={styles.sendButtonInner}>
                    <SendIcon size={24} color={theme.colors.black[700]} />
                  </View>
                )}
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

