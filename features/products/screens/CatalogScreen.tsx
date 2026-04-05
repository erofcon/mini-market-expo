import { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../hooks';
import { useFavoritesStore } from '@/store/favorites.store';
import { AppButton } from '@/components/ui/AppButton';

export function CatalogScreen() {
    const { colors } = useTheme();

    // useProducts — это наш хук React Query.
    // Он сам управляет запросом, loading/error/cache.
    const { data, isLoading, isError, refetch, isRefetching } = useProducts();

    // Достаём только нужные части store через selectors.
    // Это помогает не делать лишних перерисовок.
    const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
    const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

    // Локальное состояние поисковой строки.
    const [query, setQuery] = useState('');

    // useMemo нужен, чтобы не фильтровать массив заново
    // на каждом рендере без необходимости.
    const products = useMemo(() => {
        const list = data ?? [];
        const normalizedQuery = query.trim().toLowerCase();

        if (!normalizedQuery) return list;

        return list.filter((item) =>
            item.title.toLowerCase().includes(normalizedQuery)
        );
    }, [data, query]);

    // Первый загрузочный экран
    if (isLoading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator />
            </SafeAreaView>
        );
    }

    // Состояние ошибки
    if (isError) {
        return (
            <SafeAreaView style={styles.center}>
                <Text style={{ color: colors.text, marginBottom: 12 }}>
                    Не удалось загрузить товары
                </Text>
                <AppButton title="Повторить" onPress={() => void refetch()} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <FlatList
                data={products}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.content}

                // Pull to refresh
                refreshing={isRefetching}
                onRefresh={() => void refetch()}

                ListHeaderComponent={
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: colors.text }]}>Каталог</Text>

                        <TextInput
                            value={query}
                            onChangeText={setQuery}
                            placeholder="Поиск товара"
                            placeholderTextColor="#9ca3af"
                            style={[
                                styles.search,
                                {
                                    color: colors.text,
                                    borderColor: colors.border,
                                    backgroundColor: colors.card,
                                },
                            ]}
                        />
                    </View>
                }
                ListEmptyComponent={
                    <Text style={{ color: colors.text }}>Ничего не найдено</Text>
                }
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                renderItem={({ item }) => (
                    <ProductCard
                        product={item}
                        isFavorite={favoriteIds.includes(item.id)}
                        onToggleFavorite={() => toggleFavorite(item.id)}
                        onPress={() =>
                            router.push({
                                pathname: '/products/[id]',
                                params: { id: String(item.id) },
                            })
                        }
                    />
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 16,
    },
    header: {
        marginBottom: 16,
        gap: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    search: {
        minHeight: 48,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
    },
});