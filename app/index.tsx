import { useEffect } from 'react';
import { router } from 'expo-router';
import { loadGender } from '@/storage/userPrefs';

export default function Index() {
  useEffect(() => {
    loadGender().then((gender) => {
      router.replace('/gender-select');
    });
  }, []);

  return null;
}
