# Weather Outfit App — Design Spec
**Date:** 2026-04-23 (updated 2026-04-24)
**Status:** Approved

---

## Overview

날씨 정보를 기반으로 오늘 입을 옷을 추천해주는 모바일 앱.  
사용자의 현재 위치(GPS)를 기준으로 날씨를 조회하고, 온도 구간별 규칙 + Claude AI 코멘트로 스타일 가이드를 제공한다.  
성별 선택 후 캐릭터 일러스트로 3가지 스타일 옵션을 시각적으로 보여준다.

---

## Core Features

1. 첫 실행 시 성별 선택 (남성 / 여성), AsyncStorage에 저장
2. GPS 기반 현재 위치 자동 감지
3. OpenWeatherMap API로 실시간 날씨 조회
4. 온도 구간 규칙으로 추천 아이템 결정
5. 3가지 스타일 옵션 제시 (캐주얼 / 세미캐주얼 / 포멀)
6. 성별 × 스타일 × 날씨 조건에 맞는 정적 캐릭터 일러스트 표시
7. Claude AI가 자연스러운 스타일 코멘트 생성
8. 로그인 없이 즉시 사용 가능

---

## Primary User Flow

```
앱 최초 실행
→ 성별 선택 화면 (남성 / 여성)
→ GPS 권한 요청
→ 위치 좌표 획득
→ /api/outfit 호출 (좌표 + 성별 전달)
→ 서버: OpenWeatherMap 날씨 조회
→ 서버: 온도 구간 규칙 적용 → 3가지 스타일별 추천 아이템 결정
→ 서버: Claude API로 스타일별 코멘트 생성
→ 앱: 결과 렌더링
   - 날씨 정보
   - 스타일 3가지 카드 (캐릭터 일러스트 + 아이템 목록 + 코멘트)
   - 카드 스와이프로 스타일 선택

재실행 시 성별 선택 건너뜀 (저장된 값 사용)
```

---

## Architecture

### Phase 1 — Prototype
- **앱**: Expo (React Native)
- **날씨 API**: OpenWeatherMap (앱에서 직접 호출, `.env`로 키 관리)
- **AI**: Claude API (앱에서 직접 호출)
- **배포**: Expo Go / TestFlight

### Phase 2 — Production (App Store)
- **앱**: Expo + EAS Build
- **백엔드**: Vercel API Routes (API 키 서버에서만 관리)
  - `GET /api/outfit?lat=&lon=&gender=` → 날씨 조회 + 규칙 적용 + AI 코멘트 반환
- **배포**: App Store (iOS)

### Phase 2 API 흐름
```
Expo 앱
  └─→ GET /api/outfit?lat={lat}&lon={lon}&gender={male|female}
         └─→ OpenWeatherMap API (서버에서 호출)
         └─→ 온도 구간 규칙 적용 → 3가지 스타일 아이템 결정
         └─→ Claude API (스타일별 코멘트 생성)
         └─→ JSON 응답 반환
```

---

## Screens

### 1. 성별 선택 화면 (온보딩, 최초 1회)
- "나는 어떤 스타일로 입을까요?" 문구
- 남성 / 여성 선택 버튼
- 선택값 AsyncStorage에 저장

### 2. 메인 홈 화면
- 현재 위치명 + 날씨 아이콘 + 기온 (현재/최고/최저)
- 스타일 카드 3장 (스와이프 가능)
  - 캐릭터 일러스트 (성별 × 날씨 × 스타일)
  - 스타일명 (캐주얼 / 세미캐주얼 / 포멀)
  - 추천 아이템 목록
  - AI 코멘트 (1~2줄)
- 새로고침 버튼

### 3. (옵션) 날씨 상세
- 시간대별 기온 변화
- 오전/오후 코디 분기 추천

---

## Illustration Asset Plan

**조합 수 계산:**
- 성별: 2 (남/여)
- 날씨 구간: 5
- 스타일: 3 (캐주얼 / 세미캐주얼 / 포멀)
- **총 2 × 5 × 3 = 30장**

**에셋 확보 방법 (Phase 1):**
- 무료 일러스트 에셋 활용 (e.g., unDraw, Icons8 캐릭터)
- 또는 단순 placeholder 이미지로 프로토타입 진행

---

## Temperature Rules

| 기온 | 날씨 구간 | 캐주얼 | 세미캐주얼 | 포멀 |
|------|----------|--------|-----------|------|
| 28°C↑ | 여름 | 반팔+반바지+샌들 | 린넨셔츠+슬랙스 | 민소매원피스(여)/반팔셔츠+면바지(남) |
| 23–27°C | 초여름 | 반팔+청바지 | 얇은 가디건+슬랙스 | 블라우스+스커트(여)/셔츠+치노(남) |
| 17–22°C | 봄/가을 | 맨투맨+청바지 | 가디건+슬랙스 | 자켓+슬랙스 |
| 12–16°C | 쌀쌀 | 후드+조거팬츠 | 코트+청바지 | 트렌치코트+슬랙스 |
| 11°C↓ | 겨울 | 패딩+청바지+부츠 | 울코트+슬랙스 | 롱코트+드레스팬츠 |

---

## Error Handling

| 상황 | 처리 방식 |
|------|----------|
| GPS 권한 거부 | 안내 메시지 + 설정으로 이동 버튼 |
| 날씨 API 실패 | 재시도 버튼 표시 |
| Claude API 실패 | 아이템 목록과 일러스트는 표시, 코멘트만 생략 |
| 오프라인 | 마지막 캐시 결과 표시 또는 오프라인 안내 |

---

## Caching Strategy

- Vercel에서 동일 좌표(도시 단위 반올림) + 1시간 이내 요청은 캐싱
- 불필요한 OpenWeatherMap / Claude API 비용 절감

---

## Tech Stack

| 항목 | Phase 1 | Phase 2 |
|------|---------|---------|
| 앱 | Expo (React Native) | Expo + EAS Build |
| 날씨 API | OpenWeatherMap | OpenWeatherMap |
| AI | Claude API | Claude API |
| 백엔드 | 없음 | Vercel API Routes |
| 로컬 저장 | AsyncStorage (성별) | AsyncStorage (성별) |
| API 키 관리 | `.env` (로컬) | Vercel 환경 변수 |
| 배포 | Expo Go / TestFlight | App Store |

---

## Out of Scope

- 내 옷장 등록 기능
- 로그인 / 계정 관리
- 즐겨찾기 도시 저장
- Android / Play Store 배포
- AI 이미지 생성 (정적 일러스트 사용)
