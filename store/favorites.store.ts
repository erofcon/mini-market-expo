import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type FavoritesState = {
    favoriteIds: number[];
    toggleFavorite: (id: number) => void;
    clearFavorites: () => void;
};

export const useFavoritesStore = create<FavoritesState>()(
    persist(
        (set) => ({
            // Изначально избранных товаров нет.
            favoriteIds: [],

            // Если id уже есть в избранном — удаляем.
            // Если нет — добавляем.
            toggleFavorite: (id) =>
                set((state) => ({
                    favoriteIds: state.favoriteIds.includes(id)
                        ? state.favoriteIds.filter((item) => item !== id)
                        : [...state.favoriteIds, id],
                })),

            // Полная очистка.
            clearFavorites: () => set({ favoriteIds: [] }),
        }),
        {
            // Имя ключа в AsyncStorage.
            name: 'favorites-storage',

            // Говорим persist-мидлваре, что хранить надо в AsyncStorage.
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);