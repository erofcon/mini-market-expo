import { Stack } from 'expo-router';
import { AppProviders } from '@/providers/AppProviders';

export default function RootLayout() {
  return (
      <AppProviders>
        <Stack>
          {/* Основное приложение — группа табов */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* Экран деталей товара */}
          <Stack.Screen name="products/[id]" options={{ title: 'Товар' }} />

          {/* Экран логина открываем как модалку */}
          <Stack.Screen
              name="auth/login"
              options={{ title: 'Вход', presentation: 'modal' }}
          />
        </Stack>
      </AppProviders>
  );
}