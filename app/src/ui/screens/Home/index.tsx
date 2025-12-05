import { AppStackNavigationProps } from '@app/navigation/AppStack';
import { useNavigation } from '@react-navigation/native';
import { CreateMealBottomSheet, ICreateMealBottomSheet } from '@ui/components/CreateMealBottomSheet';
import { WelcomeModal } from '@ui/components/WelcomeModal';
import { theme } from '@ui/styles/theme';
import { PlusIcon } from 'lucide-react-native';
import React, { useRef } from 'react';
import { FlatList, Platform, RefreshControl, TouchableOpacity, View } from 'react-native';
import { HomeProvider } from '../../../HomeProvider';
import { EmptyState } from './components/EmptyState';
import { FullScreenLoader } from './components/FullScreenLoader';
import { Header } from './components/Header';
import { ItemSeparatorComponent } from './components/ItemSeparatorComponent';
import { MealCard } from './components/MealCard';
import { styles } from './styles';
import { useHomeController } from './useHomeController';

export function Home() {
  const navigation = useNavigation<AppStackNavigationProps>();
  const createMealBottomSheetRef = useRef<ICreateMealBottomSheet>(null);
  const {
    bottom,
    date,
    isInitialLoading,
    isRefreshig,
    meals,
    top,
    isLoading,
    handleNextDay,
    handlePreviousDay,
    handleRefresh,
  } = useHomeController();

  function handleOpenCreateMeal() {
    createMealBottomSheetRef.current?.open();
  }

  function handleSelectPhoto() {
    navigation.navigate('TakePicture');
  }

  function handleSelectAudio() {
    navigation.navigate('RecordAudio');
  }

  if (isInitialLoading) {
    return <FullScreenLoader />;
  }

  return (
    <View style={[styles.container, { paddingTop: top + (Platform.OS === 'android' ? 16 : 0) }]}>
      <WelcomeModal />

      <HomeProvider
        date={date}
        meals={meals}
        isLoading={isLoading}
        nextDay={handleNextDay}
        previousDay={handlePreviousDay}
      >
        <FlatList
          data={meals}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.content, { paddingBottom: bottom + 24 }]}
          ListHeaderComponent={Header}
          ListEmptyComponent={() => (
            <EmptyState
              onSelectPhoto={handleSelectPhoto}
              onSelectAudio={handleSelectAudio}
            />
          )}
          ItemSeparatorComponent={ItemSeparatorComponent}
          refreshControl={(
            <RefreshControl
              refreshing={isRefreshig}
              onRefresh={handleRefresh}
              tintColor={theme.colors.lime[900]}
              colors={[theme.colors.lime[700]]}
            />
          )}
          renderItem={({ item: meal }) => (
            <MealCard meal={meal} />
          )}
        />
      </HomeProvider>

      {meals.length > 0 && (
        <TouchableOpacity
          style={[styles.fab, { bottom: bottom + 24 }]}
          onPress={handleOpenCreateMeal}
          activeOpacity={0.8}
        >
          <PlusIcon size={28} color={theme.colors.black[700]} />
        </TouchableOpacity>
      )}

      <CreateMealBottomSheet
        ref={createMealBottomSheetRef}
        onSelectPhoto={handleSelectPhoto}
        onSelectAudio={handleSelectAudio}
      />
    </View>
  );
}
