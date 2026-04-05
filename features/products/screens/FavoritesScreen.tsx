import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProducts } from '../../products/hooks';
import { ProductCard } from '../../products/components/ProductCard';
import { useFavoritesStore } from '@/store/favorites.store';
import { AppButton } from '@/components/ui/AppButton';

export function FavoritesScreen() {
    const { colors } = useTheme();

    const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
    const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);

    // Берём все товары из API, а потом фильтруем по favoriteIds.
    const { data, isLoading } = useProducts();

    // Если избранного нет — показываем пустое состояние.
    if (favoriteIds.length === 0) {
        return (
            <SafeAreaView style={styles.center}>
                <Text style={{ color: colors.text, marginBottom: 12 }}>
                    У тебя пока нет избранных товаров
                </Text>
                <AppButton
                    title="Перейти в каталог"
                    onPress={() => router.replace('/')}
                />
            </SafeAreaView>
        );
    }

    if (isLoading) {
        return (
            <SafeAreaView style={styles.center}>
                <ActivityIndicator />
            </SafeAreaView>
        );
    }

    // Из всего списка оставляем только избранные товары.
    const favorites = (data ?? []).filter((item) =>
        favoriteIds.includes(item.id)
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <FlatList
                data={favorites}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.content}
                ListHeaderComponent={
                    <Text style={[styles.title, { color: colors.text }]}>Избранное</Text>
                }
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                renderItem={({ item }) => (
                    <ProductCard
                        product={item}
                        isFavorite={true}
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
    title: {
        marginBottom: 16,
        fontSize: 28,
        fontWeight: '700',
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
    },
});