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
