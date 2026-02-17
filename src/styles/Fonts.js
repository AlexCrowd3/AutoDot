import * as Font from 'expo-font';

export const loadFonts = async () => {
  try {
    await Font.loadAsync({
      'Comfortaa-Bold': require('../assets/fonts/Comfortaa-Bold.ttf'),
      'Comfortaa-SemiBold': require('../assets/fonts/Comfortaa-SemiBold.ttf'),
      'Comfortaa-Medium': require('../assets/fonts/Comfortaa-Medium.ttf'),
      'Comfortaa-Regular': require('../assets/fonts/Comfortaa-Regular.ttf'),
    });
  } catch (error) {
    console.log('Font loading error:', error);
  }
};