# Weather Outfit App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** GPS 기반 날씨를 조회하고, 성별/스타일(3종)별 캐릭터 일러스트와 Claude AI 코멘트로 오늘의 코디를 추천하는 Expo 모바일 앱 구현 (Phase 1 프로토타입)

**Architecture:** Expo Router 기반 2-screen 앱. 순수 로직(날씨 규칙, 스토리지)은 서비스 레이어로 분리해 Jest로 독립 테스트. UI는 성별 선택 온보딩 → 메인 홈(스와이프 스타일 카드 3장) 구조. Phase 1에서는 API 키를 `.env`로 관리하고 앱에서 직접 호출.

**Tech Stack:** Expo SDK 52, Expo Router, TypeScript, `expo-location`, `@react-native-async-storage/async-storage`, `react-native-reanimated`, Jest + `jest-expo`, OpenWeatherMap API, Claude API (claude-haiku-4-5-20251001)

---

## File Structure

```
weather-outfit-app/
├── app.json
├── package.json
├── .env                              # EXPO_PUBLIC_OWM_KEY, EXPO_PUBLIC_CLAUDE_KEY
├── tsconfig.json
├── app/
│   ├── _layout.tsx                   # Root layout (Expo Router)
│   ├── index.tsx                     # 성별 체크 후 리디렉션
│   ├── gender-select.tsx             # 온보딩 성별 선택
│   └── home.tsx                      # 메인 홈 화면
├── src/
│   ├── types.ts                      # 공유 타입 정의
│   ├── constants/
│   │   └── outfitRules.ts            # 온도 구간 규칙 + 스타일별 아이템
│   ├── services/
│   │   ├── weatherService.ts         # OpenWeatherMap API
│   │   └── outfitService.ts          # Claude API 코멘트 생성
│   ├── storage/
│   │   └── userPrefs.ts              # AsyncStorage 성별 저장/불러오기
│   ├── components/
│   │   ├── WeatherHeader.tsx         # 위치명 + 기온 + 날씨 아이콘
│   │   ├── StyleCard.tsx             # 일러스트 + 아이템 + 코멘트 카드
│   │   └── StyleCarousel.tsx         # 3장 스와이프 캐러셀
│   └── assets/
│       └── illustrations/            # 30장 정적 이미지 (placeholder)
└── __tests__/
    ├── outfitRules.test.ts
    ├── userPrefs.test.ts
    └── weatherService.test.ts
```

---

## Task 1: Expo 프로젝트 부트스트랩

**Files:**
- Create: `package.json`, `app.json`, `tsconfig.json`, `.env`, `app/_layout.tsx`, `app/index.tsx`

- [ ] **Step 1: Expo 앱 생성**

```bash
cd ~/Desktop/dev
npx create-expo-app weather-outfit-app --template blank-typescript
cd weather-outfit-app
```

- [ ] **Step 2: 필수 패키지 설치**

```bash
npx expo install expo-location expo-router @react-native-async-storage/async-storage react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-screens
npm install --save-dev jest jest-expo @testing-library/react-native @types/jest
```

- [ ] **Step 3: app.json에 Expo Router 설정**

```json
{
  "expo": {
    "name": "Weather Outfit",
    "slug": "weather-outfit-app",
    "scheme": "weather-outfit-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "platforms": ["ios"],
    "plugins": [
      "expo-router",
      [
        "expo-location",
        { "locationAlwaysAndWhenInUsePermission": "날씨 기반 코디 추천을 위해 위치 정보가 필요합니다." }
      ]
    ],
    "ios": {
      "bundleIdentifier": "com.yourname.weatheroutfit",
      "supportsTablet": false
    }
  }
}
```

- [ ] **Step 4: tsconfig.json 설정**

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  }
}
```

- [ ] **Step 5: package.json에 Jest 설정 추가**

`package.json`의 루트에 추가:
```json
{
  "jest": {
    "preset": "jest-expo",
    "testPathPattern": "__tests__",
    "moduleNameMapper": {
      "^@/(.*)$": "<rootDir>/src/$1"
    }
  }
}
```

- [ ] **Step 6: .env 생성**

```bash
touch .env
echo "EXPO_PUBLIC_OWM_KEY=여기에_OpenWeatherMap_API_키_입력" >> .env
echo "EXPO_PUBLIC_CLAUDE_KEY=여기에_Claude_API_키_입력" >> .env
echo ".env" >> .gitignore
```

- [ ] **Step 7: Root Layout 작성**

`app/_layout.tsx`:
```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="gender-select" />
      <Stack.Screen name="home" />
    </Stack>
  );
}
```

- [ ] **Step 8: 앱 실행 확인**

```bash
npx expo start
```

Expected: Expo Dev Tools 실행, 시뮬레이터에서 기본 화면 표시

- [ ] **Step 9: 커밋**

```bash
git add .
git commit -m "feat: bootstrap Expo app with Router, location, storage"
```

---

## Task 2: 공유 타입 정의

**Files:**
- Create: `src/types.ts`

- [ ] **Step 1: 타입 파일 작성**

`src/types.ts`:
```typescript
export type Gender = 'male' | 'female';
export type StyleType = 'casual' | 'semi' | 'formal';
export type WeatherTier = 'hot' | 'warm' | 'mild' | 'cool' | 'cold';

export interface OutfitItems {
  top: string;
  bottom: string;
  outer?: string;
  shoes: string;
}

export interface StyleOption {
  style: StyleType;
  label: string;
  items: OutfitItems;
  illustrationKey: string; // e.g. "male_mild_casual"
  comment?: string;        // Claude가 채워줌
}

export interface WeatherData {
  temp: number;
  tempMin: number;
  tempMax: number;
  description: string;
  icon: string;
  cityName: string;
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/types.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 3: 온도 구간 규칙 (TDD)

**Files:**
- Create: `src/constants/outfitRules.ts`
- Test: `__tests__/outfitRules.test.ts`

- [ ] **Step 1: 테스트 파일 작성**

`__tests__/outfitRules.test.ts`:
```typescript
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
```

- [ ] **Step 2: 테스트 실행해 실패 확인**

```bash
npx jest __tests__/outfitRules.test.ts
```

Expected: FAIL — `Cannot find module '@/constants/outfitRules'`

- [ ] **Step 3: outfitRules.ts 구현**

`src/constants/outfitRules.ts`:
```typescript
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
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/outfitRules.test.ts
```

Expected: PASS (7 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/constants/outfitRules.ts __tests__/outfitRules.test.ts
git commit -m "feat: add temperature tier rules and style item mappings"
```

---

## Task 4: 사용자 성별 저장소 (TDD)

**Files:**
- Create: `src/storage/userPrefs.ts`
- Test: `__tests__/userPrefs.test.ts`

- [ ] **Step 1: 테스트 파일 작성**

`__tests__/userPrefs.test.ts`:
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveGender, loadGender } from '@/storage/userPrefs';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

beforeEach(() => AsyncStorage.clear());

describe('saveGender / loadGender', () => {
  it('저장 후 불러오면 동일한 값 반환', async () => {
    await saveGender('female');
    const result = await loadGender();
    expect(result).toBe('female');
  });

  it('저장된 값 없으면 null 반환', async () => {
    const result = await loadGender();
    expect(result).toBeNull();
  });

  it('남성 저장 후 불러오기', async () => {
    await saveGender('male');
    expect(await loadGender()).toBe('male');
  });
});
```

- [ ] **Step 2: 테스트 실행해 실패 확인**

```bash
npx jest __tests__/userPrefs.test.ts
```

Expected: FAIL

- [ ] **Step 3: userPrefs.ts 구현**

`src/storage/userPrefs.ts`:
```typescript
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
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/userPrefs.test.ts
```

Expected: PASS (3 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/storage/userPrefs.ts __tests__/userPrefs.test.ts
git commit -m "feat: add gender preference storage with AsyncStorage"
```

---

## Task 5: 날씨 서비스 (TDD)

**Files:**
- Create: `src/services/weatherService.ts`
- Test: `__tests__/weatherService.test.ts`

- [ ] **Step 1: 테스트 파일 작성**

`__tests__/weatherService.test.ts`:
```typescript
import { getWeather } from '@/services/weatherService';

global.fetch = jest.fn();

const mockResponse = {
  main: { temp: 22.5, temp_min: 18.0, temp_max: 25.0 },
  weather: [{ description: '맑음', icon: '01d' }],
  name: '서울',
};

beforeEach(() => {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => mockResponse,
  });
});

afterEach(() => jest.clearAllMocks());

describe('getWeather', () => {
  it('올바른 WeatherData 구조 반환', async () => {
    const result = await getWeather(37.5665, 126.9780);
    expect(result).toEqual({
      temp: 22.5,
      tempMin: 18.0,
      tempMax: 25.0,
      description: '맑음',
      icon: '01d',
      cityName: '서울',
    });
  });

  it('fetch 호출 시 좌표가 URL에 포함됨', async () => {
    await getWeather(37.5665, 126.9780);
    const url = (global.fetch as jest.Mock).mock.calls[0][0] as string;
    expect(url).toContain('lat=37.5665');
    expect(url).toContain('lon=126.978');
  });

  it('API 실패 시 에러 throw', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false });
    await expect(getWeather(0, 0)).rejects.toThrow('날씨 정보를 불러오지 못했습니다');
  });
});
```

- [ ] **Step 2: 테스트 실행해 실패 확인**

```bash
npx jest __tests__/weatherService.test.ts
```

Expected: FAIL

- [ ] **Step 3: weatherService.ts 구현**

`src/services/weatherService.ts`:
```typescript
import { WeatherData } from '@/types';

const API_KEY = process.env.EXPO_PUBLIC_OWM_KEY ?? '';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

export async function getWeather(lat: number, lon: number): Promise<WeatherData> {
  const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=kr`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('날씨 정보를 불러오지 못했습니다');
  const data = await res.json();
  return {
    temp: data.main.temp,
    tempMin: data.main.temp_min,
    tempMax: data.main.temp_max,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    cityName: data.name,
  };
}
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/weatherService.test.ts
```

Expected: PASS (3 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/services/weatherService.ts __tests__/weatherService.test.ts
git commit -m "feat: add OpenWeatherMap weather service"
```

---

## Task 6: Claude AI 코멘트 서비스

**Files:**
- Create: `src/services/outfitService.ts`

- [ ] **Step 1: outfitService.ts 작성**

`src/services/outfitService.ts`:
```typescript
import { Gender, StyleOption, WeatherData } from '@/types';

const CLAUDE_KEY = process.env.EXPO_PUBLIC_CLAUDE_KEY ?? '';

export async function addComments(
  options: StyleOption[],
  weather: WeatherData,
  gender: Gender
): Promise<StyleOption[]> {
  const genderLabel = gender === 'female' ? '여성' : '남성';

  const results = await Promise.all(
    options.map(async (option) => {
      const items = [
        option.items.top,
        option.items.bottom,
        option.items.outer,
        option.items.shoes,
      ]
        .filter(Boolean)
        .join(', ');

      const prompt = `오늘 날씨: ${Math.round(weather.temp)}°C, ${weather.description}. ${genderLabel} ${option.label} 스타일로 ${items}을 추천합니다. 이 코디에 어울리는 짧고 자연스러운 스타일 코멘트를 2문장 이내로 한국어로 작성해주세요.`;

      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': CLAUDE_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-haiku-4-5-20251001',
            max_tokens: 150,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        const data = await res.json();
        const comment = data.content?.[0]?.text ?? '';
        return { ...option, comment };
      } catch {
        return option; // 코멘트 실패해도 아이템은 표시
      }
    })
  );

  return results;
}
```

- [ ] **Step 2: 커밋**

```bash
git add src/services/outfitService.ts
git commit -m "feat: add Claude AI outfit comment service"
```

---

## Task 7: 일러스트 에셋 매핑

**Files:**
- Create: `src/assets/illustrations/index.ts`
- Create: 30장 placeholder 이미지 (`src/assets/illustrations/*.png`)

- [ ] **Step 1: placeholder 이미지 생성**

30가지 조합의 placeholder로 단일 이미지를 재사용:
```bash
mkdir -p src/assets/illustrations
# 무료 placeholder 이미지 1장을 placeholder.png로 저장
# (실제 배포 전 디자이너 에셋으로 교체)
curl -o src/assets/illustrations/placeholder.png \
  "https://via.placeholder.com/300x500/E8F4FD/4A90E2?text=Outfit"
```

- [ ] **Step 2: 일러스트 매핑 파일 작성**

`src/assets/illustrations/index.ts`:
```typescript
const placeholder = require('./placeholder.png');

type IllustrationKey = string; // "{gender}_{tier}_{style}"

const illustrations: Record<IllustrationKey, any> = {
  // Phase 1: 모든 키를 placeholder로 매핑
  // Phase 2에서 실제 에셋으로 교체
  male_hot_casual: placeholder,
  male_hot_semi: placeholder,
  male_hot_formal: placeholder,
  male_warm_casual: placeholder,
  male_warm_semi: placeholder,
  male_warm_formal: placeholder,
  male_mild_casual: placeholder,
  male_mild_semi: placeholder,
  male_mild_formal: placeholder,
  male_cool_casual: placeholder,
  male_cool_semi: placeholder,
  male_cool_formal: placeholder,
  male_cold_casual: placeholder,
  male_cold_semi: placeholder,
  male_cold_formal: placeholder,
  female_hot_casual: placeholder,
  female_hot_semi: placeholder,
  female_hot_formal: placeholder,
  female_warm_casual: placeholder,
  female_warm_semi: placeholder,
  female_warm_formal: placeholder,
  female_mild_casual: placeholder,
  female_mild_semi: placeholder,
  female_mild_formal: placeholder,
  female_cool_casual: placeholder,
  female_cool_semi: placeholder,
  female_cool_formal: placeholder,
  female_cold_casual: placeholder,
  female_cold_semi: placeholder,
  female_cold_formal: placeholder,
};

export function getIllustration(key: string): any {
  return illustrations[key] ?? placeholder;
}
```

- [ ] **Step 3: 커밋**

```bash
git add src/assets/illustrations/
git commit -m "feat: add illustration asset mapping with placeholders"
```

---

## Task 8: WeatherHeader 컴포넌트

**Files:**
- Create: `src/components/WeatherHeader.tsx`

- [ ] **Step 1: WeatherHeader 작성**

`src/components/WeatherHeader.tsx`:
```tsx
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
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/WeatherHeader.tsx
git commit -m "feat: add WeatherHeader component"
```

---

## Task 9: StyleCard 컴포넌트

**Files:**
- Create: `src/components/StyleCard.tsx`

- [ ] **Step 1: StyleCard 작성**

`src/components/StyleCard.tsx`:
```tsx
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
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/StyleCard.tsx
git commit -m "feat: add StyleCard component with illustration and items"
```

---

## Task 10: StyleCarousel 컴포넌트

**Files:**
- Create: `src/components/StyleCarousel.tsx`

- [ ] **Step 1: StyleCarousel 작성**

`src/components/StyleCarousel.tsx`:
```tsx
import React, { useRef, useState } from 'react';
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
```

- [ ] **Step 2: 커밋**

```bash
git add src/components/StyleCarousel.tsx
git commit -m "feat: add swipeable StyleCarousel with dot indicator"
```

---

## Task 11: 성별 선택 화면

**Files:**
- Create: `app/gender-select.tsx`

- [ ] **Step 1: GenderSelect 화면 작성**

`app/gender-select.tsx`:
```tsx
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
```

- [ ] **Step 2: 커밋**

```bash
git add app/gender-select.tsx
git commit -m "feat: add gender selection onboarding screen"
```

---

## Task 12: 메인 홈 화면

**Files:**
- Create: `app/home.tsx`

- [ ] **Step 1: Home 화면 작성**

`app/home.tsx`:
```tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, SafeAreaView, ScrollView, Alert,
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
    } catch (e: any) {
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
```

- [ ] **Step 2: 커밋**

```bash
git add app/home.tsx
git commit -m "feat: add home screen with weather, carousel, and error handling"
```

---

## Task 13: 루트 진입점 (성별 체크 → 리디렉션)

**Files:**
- Modify: `app/index.tsx`

- [ ] **Step 1: index.tsx 작성**

`app/index.tsx`:
```tsx
import { useEffect } from 'react';
import { router } from 'expo-router';
import { loadGender } from '@/storage/userPrefs';

export default function Index() {
  useEffect(() => {
    loadGender().then((gender) => {
      if (gender) {
        router.replace('/home');
      } else {
        router.replace('/gender-select');
      }
    });
  }, []);

  return null;
}
```

- [ ] **Step 2: 전체 테스트 실행**

```bash
npx jest
```

Expected: 16개 테스트 PASS

- [ ] **Step 3: 앱 실행 후 전체 플로우 확인**

```bash
npx expo start
```

확인 항목:
- [ ] 최초 실행 → 성별 선택 화면 표시
- [ ] 성별 선택 → 홈 화면으로 이동
- [ ] 홈 화면에서 날씨 + 3개 스타일 카드 표시
- [ ] 카드 스와이프 동작
- [ ] 재실행 시 성별 선택 건너뜀

- [ ] **Step 4: 최종 커밋**

```bash
git add app/index.tsx
git commit -m "feat: add root redirect based on saved gender preference"
```

---

## 전체 테스트 실행

```bash
npx jest --coverage
```

Expected: 16개 테스트 PASS, 핵심 서비스 레이어 커버리지 90%+
