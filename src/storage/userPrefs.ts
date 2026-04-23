import AsyncStorage from '@react-native-async-storage/async-storage';
import { Gender } from '@/types';

const GENDER_KEY = '@weather_outfit:gender';

export async function saveGender(gender: Gender): Promise<void> {
  await AsyncStorage.setItem(GENDER_KEY, gender);
}

export async function loadGender(): Promise<Gender | null> {
  const value = await AsyncStorage.getItem(GENDER_KEY);
  return value as Gender | null;
}
