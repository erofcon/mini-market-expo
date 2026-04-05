import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { Product } from '../types';

type Props = {
    product: Product;
    isFavorite: boolean;
    onPress: () => void;
    onToggleFavorite: () => void;
};

export function ProductCard({
                                product,
                                isFavorite,
                                onPress,
                                onToggleFavorite,
                            }: Props) {
    const { colors } = useTheme();

    return (
        <Pressable
            onPress={onPress}
            style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
            ]}
        >
            <Image
                source={{ uri: product.thumbnail }}
                style={styles.image}
                contentFit="cover"
            />

            <View style={styles.content}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {product.title}
                </Text>

                <Text style={styles.description} numberOfLines={2}>
                    {product.description}
                </Text>

                <View style={styles.footer}>
                    <Text style={[styles.price, { color: colors.primary }]}>
                        ${product.price}
                    </Text>

                    <Pressable
                        onPress={(event) => {
                            // Иначе нажатие по сердцу "пробросится" наверх
                            // и откроет экран товара.
                            event.stopPropagation();
                            onToggleFavorite();
                        }}
                    >
                        <Ionicons
                            name={isFavorite ? 'heart' : 'heart-outline'}
                            size={22}
                            color={isFavorite ? '#ef4444' : colors.text}
                        />
                    </Pressable>
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        borderRadius: 16,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 180,
    },
    content: {
        padding: 14,
        gap: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
    },
    description: {
        fontSize: 13,
        color: '#6b7280',
    },
    footer: {
        marginTop: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    price: {
        fontSize: 18,
        fontWeight: '700',
    },
});