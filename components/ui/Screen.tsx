import { PropsWithChildren } from 'react';
import {
    ScrollView,
    StyleProp,
    View,
    ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@react-navigation/native';

type Props = PropsWithChildren<{
    scroll?: boolean;
    style?: StyleProp<ViewStyle>;
    contentContainerStyle?: StyleProp<ViewStyle>;
}>;

export function Screen({
                           children,
                           scroll = false,
                           style,
                           contentContainerStyle,
                       }: Props) {
    const { colors } = useTheme();

    // Если экран должен скроллиться — оборачиваем в ScrollView
    if (scroll) {
        return (
            <SafeAreaView style={[{ flex: 1, backgroundColor: colors.background }, style]}>
                <ScrollView
                    contentContainerStyle={[
                        { padding: 16, gap: 16 },
                        contentContainerStyle,
                    ]}
                    keyboardShouldPersistTaps="handled"
                >
                    {children}
                </ScrollView>
            </SafeAreaView>
        );
    }

    // Если скролл не нужен — обычный контейнер
    return (
        <SafeAreaView
            style={[
                { flex: 1, backgroundColor: colors.background, padding: 16 },
                style,
            ]}
        >
            <View style={[{ flex: 1 }, contentContainerStyle]}>{children}</View>
        </SafeAreaView>
    );
}