import { PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';

import { useSettingsStore } from '@/store/settings.store';

// QueryClient — это "сердце" React Query.
// Он хранит кэш, управляет запросами и их состояниями.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Сколько раз повторять запрос при ошибке.
            // Для мобильных приложений не стоит делать слишком агрессивно.
            retry: 1,
        },
    },
});

function NavigationThemeProvider({ children }: PropsWithChildren) {
    // Системная тема устройства: 'light' | 'dark' | null
    const systemTheme = useColorScheme();

    // Выбранная тема из нашего store.
    const themeMode = useSettingsStore((state) => state.themeMode);

    // Если выбрано "system", то подстраиваемся под устройство.
    // Иначе используем конкретное значение.
    const resolvedTheme =
        themeMode === 'system' ? systemTheme ?? 'light' : themeMode;

    return (
        <ThemeProvider
            value={resolvedTheme === 'dark' ? DarkTheme : DefaultTheme}
        >
            {/* Цвет статус-бара тоже подстраиваем под тему */}
            <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
            {children}
        </ThemeProvider>
    );
}

export function AppProviders({ children }: PropsWithChildren) {
    return (
        // Нужен для gesture-based библиотек и многих навигационных сценариев.
        <GestureHandlerRootView style={{ flex: 1 }}>
            {/* Даёт контекст safe area для всего приложения */}
            <SafeAreaProvider>
                {/* Даёт доступ к React Query во всём приложении */}
                <QueryClientProvider client={queryClient}>
                    {/* Даёт тему навигации и colors через useTheme */}
                    <NavigationThemeProvider>{children}</NavigationThemeProvider>
                </QueryClientProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}