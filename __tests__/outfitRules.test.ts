import { getTier, getStyleOptions } from '@/constants/outfitRules';

describe('getTier', () => {
  it('28도 이상은 hot', () => expect(getTier(30)).toBe('hot'));
  it('28도 경계는 hot', () => expect(getTier(28)).toBe('hot'));
  it('23도는 warm', () => expect(getTier(23)).toBe('warm'));
  it('17도는 mild', () => expect(getTier(17)).toBe('mild'));
  it('12도는 cool', () => expect(getTier(12)).toBe('cool'));
  it('11도 이하는 cold', () => expect(getTier(11)).toBe('cold'));
  it('0도는 cold', () => expect(getTier(0)).toBe('cold'));
});

describe('getStyleOptions', () => {
  it('남성 mild 3가지 스타일 반환', () => {
    const options = getStyleOptions('male', 'mild');
    expect(options).toHaveLength(3);
    expect(options.map(o => o.style)).toEqual(['casual', 'semi', 'formal']);
  });

  it('여성 hot casual 일러스트 키 형식 확인', () => {
    const options = getStyleOptions('female', 'hot');
    const casual = options.find(o => o.style === 'casual')!;
    expect(casual.illustrationKey).toBe('female_hot_casual');
  });

  it('각 옵션은 top, bottom, shoes 포함', () => {
    const options = getStyleOptions('male', 'cold');
    options.forEach(option => {
      expect(option.items.top).toBeTruthy();
      expect(option.items.bottom).toBeTruthy();
      expect(option.items.shoes).toBeTruthy();
    });
  });
});
