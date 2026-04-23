import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { WeatherData } from '@/types';

interface Props {
  weather: WeatherData;
}

export function WeatherHeader({ weather }: Props) {
  const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
  return (
    <View style={styles.container}>
      <Text style={styles.city}>{weather.cityName}</Text>
      <View style={styles.row}>
        <Image source={{ uri: iconUrl }} style={styles.icon} />
        <Text style={styles.temp}>{Math.round(weather.temp)}°C</Text>
      </View>
      <Text style={styles.range}>
        최저 {Math.round(weather.tempMin)}° / 최고 {Math.round(weather.tempMax)}°
      </Text>
      <Text style={styles.desc}>{weather.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 20 },
  city: { fontSize: 18, color: '#666', marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 60, height: 60 },
  temp: { fontSize: 56, fontWeight: '300', color: '#1a1a1a' },
  range: { fontSize: 14, color: '#888', marginTop: 4 },
  desc: { fontSize: 14, color: '#888', marginTop: 2 },
});
