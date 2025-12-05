import AsyncStorage from '@react-native-async-storage/async-storage';
import { Modal, Platform, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAccount } from '@app/hooks/queries/useAccount';
import { Goal } from '@app/types/Goal';
import { theme } from '@ui/styles/theme';
import { useEffect, useState } from 'react';
import { AppText } from '../AppText';
import { Button } from '../Button';
import { GoalStats } from '../GoalStats';
import { styles } from './styles';

const goalsMap: Record<Goal, { icon: string; label: string }> = {
  LOSE: {
    icon: '🥦',
    label: 'Perder Peso',
  },
  MAINTAIN: {
    icon: '🍍',
    label: 'Manter o Peso',
  },
  GAIN: {
    icon: '🥩',
    label: 'Ganhar Peso',
  },
};

export function WelcomeModal() {
  const { account } = useAccount();
  const [visible, setVisible] = useState(false);
  const { bottom } = useSafeAreaInsets();

  const goal = account?.profile?.goal ? goalsMap[account.profile.goal] : null;

  // Debug logs
  useEffect(() => {
    console.log('[WelcomeModal] account:', !!account);
    console.log('[WelcomeModal] goal:', goal);
    console.log('[WelcomeModal] visible:', visible);
  }, [account, goal, visible]);

  // Verifica se é um signup recente
  useEffect(() => {
    async function checkRecentSignUp() {
      const isRecentSignUp = await AsyncStorage.getItem('@foodiary:recentSignUp');
      console.log('[WelcomeModal] isRecentSignUp:', isRecentSignUp);
      console.log('[WelcomeModal] goal:', goal);

      if (isRecentSignUp === 'true' && goal) {
        console.log('[WelcomeModal] Setting visible to TRUE');
        setVisible(true);
      }
    }

    checkRecentSignUp();
  }, [goal]);

  async function handleClose() {
    // Remove o flag de signup recente
    await AsyncStorage.removeItem('@foodiary:recentSignUp');
    console.log('[WelcomeModal] Removed recent sign up flag');
    setVisible(false);
  }

  // Só mostra o modal se tiver o goal carregado
  const shouldShowModal = visible && goal;

  console.log('[WelcomeModal] shouldShowModal:', shouldShowModal);

  return (
    <Modal
      visible={shouldShowModal}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <StatusBar animated barStyle="light-content" />

      <View style={styles.container}>
        <SafeAreaProvider>
          <SafeAreaView style={styles.wrapper}>
            <View style={styles.content}>
              <View style={styles.header}>
                <View style={styles.icon}>
                  <AppText>{goal?.icon}</AppText>
                </View>

                <View style={styles.headerContent}>
                  <AppText
                    color={theme.colors.gray[100]}
                    align="center"
                    size="3xl"
                    weight="semiBold"
                    style={styles.title}
                  >
                    Seu plano de dieta para{' '}
                    <Text style={styles.titleHighlight}>
                      {goal?.label}
                    </Text>
                    {' '}está pronto!
                  </AppText>
                  <AppText color={theme.colors.gray[600]} align="center">
                    Essa é a recomendação diária recomendada para seu plano. Fique tranquilo, você poderá editar depois caso deseje.
                  </AppText>
                </View>
              </View>

              <View style={styles.body}>
                <GoalStats
                  calories={{ goal: account?.goal?.calories || 0 }}
                  proteins={{ goal: account?.goal?.proteins || 0 }}
                  carbohydrates={{ goal: account?.goal?.carbohydrates || 0 }}
                  fats={{ goal: account?.goal?.fats || 0 }}
                />
              </View>
            </View>

            <View style={[
              styles.footer,
              { paddingBottom: Math.max(bottom, Platform.OS === 'android' ? 32 : 24) },
            ]}>
              <Button onPress={handleClose}>
                Começar meu plano
              </Button>
            </View>
          </SafeAreaView>
        </SafeAreaProvider>
      </View>
    </Modal>
  );
}
