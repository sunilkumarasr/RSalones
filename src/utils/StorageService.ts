import AsyncStorage from '@react-native-async-storage/async-storage';

class StorageService {
  async setItem(key: string, value: any): Promise<void> {
    try {
      if (!key) {
        console.error('[StorageService] ❌ Key is null or empty');
        return;
      }

      if (value === null || value === undefined) {
        console.warn(`[StorageService] ⚠️ Skipping "${key}" because value is null/undefined`);
        return;
      }

      const stringValue = String(value);
      console.log(`[StorageService] ✅ Saving -> ${key}:`, stringValue);
      await AsyncStorage.setItem(key, stringValue);
    } catch (error) {
      console.error(`[StorageService] ❌ Error saving "${key}":`, error);
    }
  }

  async getItem(key: string): Promise<string | null> {
    try {
      if (!key) {
        console.error('[StorageService] ❌ getItem key is null or empty');
        return null;
      }
      const value = await AsyncStorage.getItem(key);
      console.log(`[StorageService] 📦 Retrieved -> ${key}:`, value);
      return value;
    } catch (error) {
      console.error(`[StorageService] ❌ Error getting "${key}":`, error);
      return null;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`[StorageService] ❌ Error removing "${key}":`, error);
    }
  }

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('[StorageService] 🧹 Cleared all data');
    } catch (error) {
      console.error('[StorageService] ❌ Error clearing all:', error);
    }
  }
}

export default new StorageService();
