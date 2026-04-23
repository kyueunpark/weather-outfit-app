import React, { useState } from 'react';
import { View, FlatList, Dimensions, StyleSheet } from 'react-native';
import { StyleOption } from '@/types';
import { StyleCard } from './StyleCard';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.8;
const CARD_MARGIN = (width - CARD_WIDTH) / 2;

interface Props {
  options: StyleOption[];
}

export function StyleCarousel({ options }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <View>
      <FlatList
        data={options}
        keyExtractor={(item) => item.style}
        renderItem={({ item }) => (
          <View style={{ marginHorizontal: 10 }}>
            <StyleCard option={item} />
          </View>
        )}
        horizontal
        pagingEnabled={false}
        snapToInterval={CARD_WIDTH + 20}
        snapToAlignment="center"
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: CARD_MARGIN - 10 }}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + 20));
          setActiveIndex(index);
        }}
      />
      <View style={styles.dots}>
        {options.map((_, i) => (
          <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 12, gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ddd' },
  dotActive: { backgroundColor: '#333', width: 18 },
});
