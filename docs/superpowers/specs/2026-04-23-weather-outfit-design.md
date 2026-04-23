# Weather Outfit App — Design Spec
**Date:** 2026-04-23  
**Status:** Approved

---

## Overview

날씨 정보를 기반으로 오늘 입을 옷을 추천해주는 모바일 앱.  
사용자의 현재 위치(GPS)를 기준으로 날씨를 조회하고, 온도 구간별 규칙 + Claude AI 코멘트로 스타일 가이드를 제공한다.

---

## Core Features

1. GPS 기반 현재 위치 자동 감지
2. OpenWeatherMap API로 실시간 날씨 조회
3. 온도 구간 규칙으로 추천 아이템 결정
4. Claude AI가 자연스러운 스타일 코멘트 생성
5. 로그인 없이 즉시 사용 가능

---

## Primary User Flow

```
앱 실행
→ GPS 권한 요청
→ 위치 좌표 획득
→ /api/outfit 호출 (좌표 전달)
→ 서버: OpenWeatherMap 날씨 조회
→ 서버: 온도 구간 규칙 적용 → 추천 아이템 결정
→ 서버: Claude API로 스타일 코멘트 생성
→ 앱: 결과 렌더링 (날씨 정보 + 추천 아이템 + 코멘트)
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
  - `GET /api/outfit?lat=&lon=` → 날씨 조회 + 규칙 적용 + AI 코멘트 반환
- **배포**: App Store (iOS)

### Phase 2 API 흐름
```
Expo 앱
  └─→ GET /api/outfit?lat={lat}&lon={lon}
         └─→ OpenWeatherMap API (서버에서 호출)
         └─→ 온도 구간 규칙 적용
         └─→ Claude API (코멘트 생성)
         └─→ JSON 응답 반환
```

---

## Screens

### 1. 메인 홈 화면
- 현재 위치명
- 날씨 아이콘 + 기온 (현재/최고/최저)
- 추천 아이템 목록 (상의 / 하의 / 아우터 / 기타)
- AI 스타일 코멘트 (1~2줄)
- 새로고침 버튼

### 2. (옵션) 날씨 상세
- 시간대별 기온 변화
- 오전/오후 코디 분기 추천

---

## Temperature Rules

| 기온 | 추천 아이템 |
|------|-------------|
| 28°C 이상 | 반팔, 반바지, 샌들 |
| 23–27°C | 반팔, 얇은 긴팔 |
| 17–22°C | 가디건, 청바지, 운동화 |
| 12–16°C | 자켓, 슬랙스, 스니커즈 |
| 11°C 이하 | 코트, 두꺼운 니트, 부츠 |

---

## Error Handling

| 상황 | 처리 방식 |
|------|----------|
| GPS 권한 거부 | 안내 메시지 + 설정으로 이동 버튼 |
| 날씨 API 실패 | 재시도 버튼 표시 |
| Claude API 실패 | 아이템 목록은 표시, 코멘트만 생략 |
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
| API 키 관리 | `.env` (로컬) | Vercel 환경 변수 |
| 배포 | Expo Go / TestFlight | App Store |

---

## Out of Scope

- 내 옷장 등록 기능
- 로그인 / 계정 관리
- 즐겨찾기 도시 저장
- Android / Play Store 배포
