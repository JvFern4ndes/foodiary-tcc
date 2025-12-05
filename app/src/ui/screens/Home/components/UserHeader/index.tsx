import { useAccount } from '@app/hooks/queries/useAccount';
import { AppStackNavigationProps } from '@app/navigation/AppStack';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@ui/components/AppText';
import { Avatar } from '@ui/components/Avatar';
import { Button } from '@ui/components/Button';
import { theme } from '@ui/styles/theme';
import { TargetIcon } from 'lucide-react-native';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { styles } from './styles';

export function UserHeader() {
  const { account } = useAccount();
  const navigation = useNavigation<AppStackNavigationProps>();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.userInfo}
        onPress={() => navigation.navigate('Profile')}
        activeOpacity={0.7}
      >
        <Avatar
          photoURL={account!.profile.photoURL}
          name={account!.profile.name}
          size={48}
        />

        <View style={styles.greetings}>
          <AppText size="sm" color={theme.colors.gray[700]}>Olá, 👋</AppText>
          <AppText weight="semiBold">
            {account!.profile.name}
          </AppText>
        </View>
      </TouchableOpacity>

      <Button
        variant="ghost"
        leftIcon={TargetIcon}
        onPress={() => navigation.navigate('Goals')}
      >
        Metas
      </Button>
    </View>
  );
}
