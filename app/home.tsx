import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, SafeAreaView, ScrollView,
} from 'react-native';
import * as Location from 'expo-location';
import { loadGender } from '@/storage/userPrefs';
import { getWeather } from '@/services/weatherService';
import { addComments } from '@/services/outfitService';
import { getTier, getStyleOptions } from '@/constants/outfitRules';
import { WeatherHeader } from '@/components/WeatherHeader';
import { StyleCarousel } from '@/components/StyleCarousel';
import { Gender, WeatherData, StyleOption } from '@/types';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; weather: WeatherData; options: StyleOption[] };

export default function HomeScreen() {
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState({ status: 'error', message: '위치 권한이 필요합니다.\n설정에서 위치 접근을 허용해주세요.' });
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const gender = (await loadGender()) as Gender ?? 'female';
      const weather = await getWeather(location.coords.latitude, location.coords.longitude);
      const tier = getTier(weather.temp);
      const baseOptions = getStyleOptions(gender, tier);
      const options = await addComments(baseOptions, weather, gender);
      setState({ status: 'ready', weather, options });
    } catch (error) {
      const e = error as Error;
      setState({ status: 'error', message: e.message ?? '알 수 없는 오류가 발생했습니다.' });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#333" />
        <Text style={styles.loadingText}>날씨를 불러오는 중...</Text>
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>{state.message}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={load}>
          <Text style={styles.retryText}>다시 시도</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <WeatherHeader weather={state.weather} />
        <Text style={styles.sectionTitle}>오늘의 코디 추천</Text>
        <StyleCarousel options={state.options} />
      </ScrollView>
      <TouchableOpacity style={styles.refresh} onPress={load}>
        <Text style={styles.refreshText}>↻ 새로고침</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { paddingBottom: 80 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText: { marginTop: 12, color: '#888', fontSize: 15 },
  errorText: { fontSize: 16, color: '#e55', textAlign: 'center', lineHeight: 24, marginBottom: 20 },
  retryButton: { backgroundColor: '#333', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#1a1a1a', textAlign: 'center', marginVertical: 16 },
  refresh: {
    position: 'absolute', bottom: 20, alignSelf: 'center',
    backgroundColor: '#1a1a1a', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24,
  },
  refreshText: { color: '#fff', fontSize: 15, fontWeight: '500' },
});
