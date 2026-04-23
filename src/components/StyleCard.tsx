import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { StyleOption } from '@/types';
import { getIllustration } from '@/assets/illustrations';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.8;

interface Props {
  option: StyleOption;
}

export function StyleCard({ option }: Props) {
  const items = [
    option.items.top,
    option.items.bottom,
    option.items.outer,
    option.items.shoes,
  ].filter(Boolean) as string[];

  return (
    <View style={styles.card}>
      <Image
        source={getIllustration(option.illustrationKey)}
        style={styles.illustration}
        resizeMode="contain"
      />
      <Text style={styles.label}>{option.label}</Text>
      <View style={styles.items}>
        {items.map((item, i) => (
          <Text key={i} style={styles.item}>• {item}</Text>
        ))}
      </View>
      {option.comment ? (
        <Text style={styles.comment}>{option.comment}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  illustration: { width: 200, height: 280, marginBottom: 16 },
  label: { fontSize: 18, fontWeight: '600', color: '#1a1a1a', marginBottom: 12 },
  items: { alignSelf: 'stretch', marginBottom: 12 },
  item: { fontSize: 14, color: '#444', lineHeight: 24 },
  comment: { fontSize: 13, color: '#888', textAlign: 'center', fontStyle: 'italic', lineHeight: 20 },
});
