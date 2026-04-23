import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { saveGender } from '@/storage/userPrefs';
import { Gender } from '@/types';

export default function GenderSelectScreen() {
  const select = async (gender: Gender) => {
    await saveGender(gender);
    router.replace('/home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>나는 어떤 스타일로{'\n'}입을까요?</Text>
      <Text style={styles.subtitle}>날씨에 맞는 코디를 추천해드릴게요</Text>
      <View style={styles.buttons}>
        <TouchableOpacity style={styles.button} onPress={() => select('female')}>
          <Text style={styles.emoji}>👩</Text>
          <Text style={styles.buttonText}>여성</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => select('male')}>
          <Text style={styles.emoji}>👨</Text>
          <Text style={styles.buttonText}>남성</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', color: '#1a1a1a', lineHeight: 38 },
  subtitle: { fontSize: 15, color: '#888', marginTop: 12, marginBottom: 48 },
  buttons: { flexDirection: 'row', gap: 20 },
  button: {
    width: 140, height: 160, backgroundColor: '#fff', borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  emoji: { fontSize: 48, marginBottom: 12 },
  buttonText: { fontSize: 18, fontWeight: '600', color: '#1a1a1a' },
});
