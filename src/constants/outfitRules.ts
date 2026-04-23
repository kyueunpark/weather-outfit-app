import { Gender, StyleType, WeatherTier, StyleOption } from '@/types';

export function getTier(temp: number): WeatherTier {
  if (temp >= 28) return 'hot';
  if (temp >= 23) return 'warm';
  if (temp >= 17) return 'mild';
  if (temp >= 12) return 'cool';
  return 'cold';
}

const STYLE_LABELS: Record<StyleType, string> = {
  casual: '캐주얼',
  semi: '세미캐주얼',
  formal: '포멀',
};

type OutfitMap = Record<WeatherTier, Record<StyleType, { top: string; bottom: string; outer?: string; shoes: string }>>;

const MALE_OUTFITS: OutfitMap = {
  hot:  { casual: { top: '반팔 티셔츠', bottom: '반바지', shoes: '슬리퍼' },
           semi:   { top: '린넨 반팔 셔츠', bottom: '면 바지', shoes: '로퍼' },
           formal: { top: '반팔 셔츠', bottom: '치노팬츠', shoes: '더비슈즈' } },
  warm: { casual: { top: '반팔 티셔츠', bottom: '청바지', shoes: '스니커즈' },
           semi:   { top: '얇은 긴팔 셔츠', bottom: '슬랙스', shoes: '로퍼' },
           formal: { top: '버튼다운 셔츠', bottom: '치노팬츠', shoes: '더비슈즈' } },
  mild: { casual: { top: '맨투맨', bottom: '청바지', shoes: '스니커즈' },
           semi:   { top: '가디건', outer: '가디건', bottom: '슬랙스', shoes: '로퍼' },
           formal: { top: '셔츠', outer: '자켓', bottom: '슬랙스', shoes: '더비슈즈' } },
  cool: { casual: { top: '후드티', outer: '점퍼', bottom: '조거팬츠', shoes: '스니커즈' },
           semi:   { top: '니트', outer: '코트', bottom: '청바지', shoes: '첼시부츠' },
           formal: { top: '셔츠', outer: '트렌치코트', bottom: '슬랙스', shoes: '더비슈즈' } },
  cold: { casual: { top: '두꺼운 니트', outer: '패딩', bottom: '청바지', shoes: '부츠' },
           semi:   { top: '터틀넥', outer: '울 코트', bottom: '슬랙스', shoes: '첼시부츠' },
           formal: { top: '셔츠', outer: '롱코트', bottom: '드레스팬츠', shoes: '더비슈즈' } },
};

const FEMALE_OUTFITS: OutfitMap = {
  hot:  { casual: { top: '민소매 티셔츠', bottom: '반바지', shoes: '샌들' },
           semi:   { top: '린넨 블라우스', bottom: '미디 스커트', shoes: '플랫슈즈' },
           formal: { top: '민소매 원피스', bottom: '(원피스)', shoes: '힐' } },
  warm: { casual: { top: '반팔 티셔츠', bottom: '청바지', shoes: '스니커즈' },
           semi:   { top: '얇은 블라우스', bottom: '플레어 스커트', shoes: '플랫슈즈' },
           formal: { top: '민소매 블라우스', bottom: '슬랙스', shoes: '힐' } },
  mild: { casual: { top: '맨투맨', bottom: '청바지', shoes: '스니커즈' },
           semi:   { top: '가디건', outer: '가디건', bottom: '미디 스커트', shoes: '로퍼' },
           formal: { top: '블라우스', outer: '자켓', bottom: '슬랙스', shoes: '힐' } },
  cool: { casual: { top: '후드티', outer: '점퍼', bottom: '레깅스', shoes: '스니커즈' },
           semi:   { top: '니트', outer: '코트', bottom: '미디 스커트', shoes: '앵클부츠' },
           formal: { top: '블라우스', outer: '트렌치코트', bottom: '슬랙스', shoes: '힐' } },
  cold: { casual: { top: '두꺼운 니트', outer: '패딩', bottom: '청바지', shoes: '부츠' },
           semi:   { top: '터틀넥', outer: '울 코트', bottom: '미디 스커트', shoes: '앵클부츠' },
           formal: { top: '블라우스', outer: '롱코트', bottom: '드레스팬츠', shoes: '힐' } },
};

const STYLES: StyleType[] = ['casual', 'semi', 'formal'];

export function getStyleOptions(gender: Gender, tier: WeatherTier): StyleOption[] {
  const outfits = gender === 'male' ? MALE_OUTFITS : FEMALE_OUTFITS;
  return STYLES.map(style => ({
    style,
    label: STYLE_LABELS[style],
    items: outfits[tier][style],
    illustrationKey: `${gender}_${tier}_${style}`,
  }));
}
