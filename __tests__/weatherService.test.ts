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
