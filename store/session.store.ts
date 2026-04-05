import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type User = {
    email: string;
};

type SessionState = {
    user: User | null;
    login: (email: string) => void;
    logout: () => void;
};

export const useSessionStore = create<SessionState>()(
    persist(
        (set) => ({
            // До логина пользователь отсутствует.
            user: null,

            // Для демо просто сохраняем email.
            // В реальном проекте здесь был бы результат auth-запроса.
            login: (email) => set({ user: { email } }),

            // Выход очищает сессию.
            logout: () => set({ user: null }),
        }),
        {
            name: 'session-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);