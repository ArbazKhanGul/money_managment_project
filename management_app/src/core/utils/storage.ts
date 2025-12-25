import { MMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';

// MMKV Storage - Fast synchronous storage
export const mmkvStorage = new MMKV({
  id: 'money-management-app',
  encryptionKey: 'your-encryption-key', // Change this in production
});

// Storage wrapper with both sync and async methods
export const storage = {
  // Synchronous methods (MMKV)
  set: (key: string, value: string) => {
    mmkvStorage.set(key, value);
  },

  getString: (key: string): string | undefined => {
    return mmkvStorage.getString(key);
  },

  setNumber: (key: string, value: number) => {
    mmkvStorage.set(key, value);
  },

  getNumber: (key: string): number | undefined => {
    return mmkvStorage.getNumber(key);
  },

  setBoolean: (key: string, value: boolean) => {
    mmkvStorage.set(key, value);
  },

  getBoolean: (key: string): boolean | undefined => {
    return mmkvStorage.getBoolean(key);
  },

  setObject: <T>(key: string, value: T) => {
    mmkvStorage.set(key, JSON.stringify(value));
  },

  getObject: <T>(key: string): T | null => {
    const value = mmkvStorage.getString(key);
    if (value) {
      try {
        return JSON.parse(value) as T;
      } catch {
        return null;
      }
    }
    return null;
  },

  delete: (key: string) => {
    mmkvStorage.delete(key);
  },

  contains: (key: string): boolean => {
    return mmkvStorage.contains(key);
  },

  clearAll: () => {
    mmkvStorage.clearAll();
  },

  getAllKeys: (): string[] => {
    return mmkvStorage.getAllKeys();
  },
};

// Async Storage wrapper (for React Query persistence, etc.)
export const asyncStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error('AsyncStorage setItem error:', error);
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('AsyncStorage removeItem error:', error);
    }
  },

  clear: async (): Promise<void> => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('AsyncStorage clear error:', error);
    }
  },

  getAllKeys: async (): Promise<readonly string[]> => {
    try {
      return await AsyncStorage.getAllKeys();
    } catch {
      return [];
    }
  },

  multiGet: async (
    keys: string[],
  ): Promise<readonly [string, string | null][]> => {
    try {
      return await AsyncStorage.multiGet(keys);
    } catch {
      return [];
    }
  },

  multiSet: async (keyValuePairs: [string, string][]): Promise<void> => {
    try {
      await AsyncStorage.multiSet(keyValuePairs);
    } catch (error) {
      console.error('AsyncStorage multiSet error:', error);
    }
  },

  multiRemove: async (keys: string[]): Promise<void> => {
    try {
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('AsyncStorage multiRemove error:', error);
    }
  },
};

// Zustand persist storage adapter for MMKV
export const zustandMMKVStorage = {
  getItem: (name: string) => {
    const value = mmkvStorage.getString(name);
    return value ?? null;
  },
  setItem: (name: string, value: string) => {
    mmkvStorage.set(name, value);
  },
  removeItem: (name: string) => {
    mmkvStorage.delete(name);
  },
};

export default storage;
