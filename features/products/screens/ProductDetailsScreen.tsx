import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useTheme } from '@react-navigation/native';

import { useProduct } from '../hooks';
import { useFavoritesStore } from '@/store/favorites.store';
import { Screen } from '@/components/ui/Screen';
import { AppButton } from '@/components/ui/AppButton';

export function ProductDetailsScreen() {
    const { colors } = useTheme();

    // Получаем params из маршрута /products/[id]
    const params = useLocalSearchParams<{ id?: string }>();

    // Преобразуем строковый id в число
    const id = Number(params.id);

    // Проверяем валидность id
    const isValidId = Number.isFinite(id);

    // ВАЖНО:
    // Хуки нельзя вызывать условно.
    // Поэтому useProduct вызываем всегда.
    // А сам хук уже не выполнит запрос, если enabled=false.
    const { data, isLoading, isError, refetch } = useProduct(id);

    const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
    const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

    if (!isValidId) {
        return (
            <Screen>
                <Text style={{ color: colors.text }}>Некорректный id товара</Text>
            </Screen>
        );
    }

    if (isLoading) {
        return (
            <Screen contentContainerStyle={styles.center}>
                <ActivityIndicator />
            </Screen>
        );
    }

    if (isError || !data) {
        return (
            <Screen contentContainerStyle={styles.center}>
                <Text style={{ color: colors.text, marginBottom: 12 }}>
                    Не удалось загрузить товар
                </Text>
                <AppButton title="Повторить" onPress={() => void refetch()} />
            </Screen>
        );
    }

    const isFavorite = favoriteIds.includes(data.id);

    return (
        <Screen scroll contentContainerStyle={styles.content}>
            <Image
                source={{ uri: data.thumbnail }}
                style={styles.image}
                contentFit="cover"
            />

            <View style={styles.info}>
                <Text style={[styles.title, { color: colors.text }]}>{data.title}</Text>

                <Text style={[styles.price, { color: colors.primary }]}>
                    ${data.price}
                </Text>

                <Text style={[styles.meta, { color: colors.text }]}>
                    Категория: {data.category}
                </Text>

                <Text style={[styles.meta, { color: colors.text }]}>
                    Рейтинг: {data.rating}
                </Text>

                <Text style={[styles.description, { color: colors.text }]}>
                    {data.description}
                </Text>

                <AppButton
                    title={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
                    onPress={() => toggleFavorite(data.id)}
                />

                <AppButton
                    title="Открыть карту магазина"
                    variant="outline"
                    onPress={() => router.navigate('/(tabs)/map')}
                />

            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: 16,
    },
    image: {
        width: '100%',
        height: 280,
        borderRadius: 16,
    },
    info: {
        gap: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    price: {
        fontSize: 24,
        fontWeight: '700',
    },
    meta: {
        fontSize: 14,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});