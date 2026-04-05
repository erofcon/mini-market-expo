import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@react-navigation/native';

import { Screen } from '@/components/ui/Screen';
import { AppButton } from '@/components/ui/AppButton';
import { useSessionStore } from '@/store/session.store';
import { useSettingsStore } from '@/store/settings.store';
import { useFavoritesStore } from '@/store/favorites.store';

export function ProfileScreen() {
    const { colors } = useTheme();

    const user = useSessionStore((state) => state.user);
    const logout = useSessionStore((state) => state.logout);

    const themeMode = useSettingsStore((state) => state.themeMode);
    const setThemeMode = useSettingsStore((state) => state.setThemeMode);

    const clearFavorites = useFavoritesStore((state) => state.clearFavorites);

    return (
        <Screen scroll contentContainerStyle={styles.content}>
            <Text style={[styles.title, { color: colors.text }]}>Профиль</Text>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {user ? (
                    <>
                        <Text style={[styles.text, { color: colors.text }]}>
                            Ты вошел как: {user.email}
                        </Text>
                        <AppButton title="Выйти" variant="outline" onPress={logout} />
                    </>
                ) : (
                    <>
                        <Text style={[styles.text, { color: colors.text }]}>
                            Пользователь не авторизован
                        </Text>
                        <AppButton
                            title="Войти"
                            onPress={() => router.push('/auth/login')}
                        />
                    </>
                )}
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Тема</Text>

                <View style={styles.buttons}>
                    <AppButton
                        title="System"
                        variant={themeMode === 'system' ? 'primary' : 'outline'}
                        onPress={() => setThemeMode('system')}
                    />
                    <AppButton
                        title="Light"
                        variant={themeMode === 'light' ? 'primary' : 'outline'}
                        onPress={() => setThemeMode('light')}
                    />
                    <AppButton
                        title="Dark"
                        variant={themeMode === 'dark' ? 'primary' : 'outline'}
                        onPress={() => setThemeMode('dark')}
                    />
                </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Данные</Text>
                <AppButton
                    title="Очистить избранное"
                    variant="outline"
                    onPress={clearFavorites}
                />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    card: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        gap: 12,
    },
    text: {
        fontSize: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    buttons: {
        gap: 10,
    },
});