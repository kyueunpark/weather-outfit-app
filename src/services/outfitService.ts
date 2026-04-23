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
