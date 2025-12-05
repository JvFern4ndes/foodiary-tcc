import { RouteProp } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { ConfirmPicture } from '@ui/screens/ConfirmPicture';
import { Goals } from '@ui/screens/Goals';
import { Home } from '@ui/screens/Home';
import { LoadingMeal } from '@ui/screens/LoadingMeal';
import { MealDetails } from '@ui/screens/MealDetails';
import { Profile } from '@ui/screens/Profile';
import { RecordAudio } from '@ui/screens/RecordAudio';
import { TakePicture } from '@ui/screens/TakePicture';

type AppStackParamList = {
  Home: undefined;
  Profile: undefined;
  Goals: undefined;
  TakePicture: undefined;
  ConfirmPicture: { photoUri: string };
  LoadingMeal: { photoUri: string; mealId?: string; isAudio?: boolean };
  RecordAudio: undefined;
  MealDetails: { mealId: string; photoUri?: string; audioUri?: string };
};

export type AppStackNavigationProps = NativeStackNavigationProp<AppStackParamList>;

export type AppStackScreenProps<
  TRouteName extends keyof AppStackParamList,
> = NativeStackScreenProps<AppStackParamList, TRouteName>;

export type AppStackRouteProps<
  TRouteName extends keyof AppStackParamList,
> = RouteProp<AppStackParamList, TRouteName>;

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="Goals" component={Goals} />
      <Stack.Screen name="TakePicture" component={TakePicture} />
      <Stack.Screen name="ConfirmPicture" component={ConfirmPicture} />
      <Stack.Screen name="LoadingMeal" component={LoadingMeal} />
      <Stack.Screen name="RecordAudio" component={RecordAudio} />
      <Stack.Screen name="MealDetails" component={MealDetails} />
    </Stack.Navigator>
  );
}
