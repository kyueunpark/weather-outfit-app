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
