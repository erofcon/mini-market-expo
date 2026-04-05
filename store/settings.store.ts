import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'system' | 'light' | 'dark';

type SettingsState = {
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
};

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            // По умолчанию следуем системной теме.
            themeMode: 'system',

            // Меняем режим темы.
            setThemeMode: (mode) => set({ themeMode: mode }),
        }),
        {
            name: 'settings-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);