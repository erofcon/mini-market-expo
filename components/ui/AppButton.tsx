import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@react-navigation/native';

type Props = {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'outline';
    disabled?: boolean;
};

export function AppButton({
                              title,
                              onPress,
                              variant = 'primary',
                              disabled = false,
                          }: Props) {
    const { colors } = useTheme();

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({ pressed }) => [
                styles.button,
                // Выбираем оформление в зависимости от variant
                variant === 'primary'
                    ? { backgroundColor: colors.primary, borderColor: colors.primary }
                    : { backgroundColor: 'transparent', borderColor: colors.border },

                // pressed приходит от Pressable автоматически
                // и позволяет менять стиль в момент нажатия
                pressed && styles.pressed,

                disabled && styles.disabled,
            ]}
        >
            <Text
                style={[
                    styles.text,
                    { color: variant === 'primary' ? '#fff' : colors.text },
                ]}
            >
                {title}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 48,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
    },
    pressed: {
        opacity: 0.85,
    },
    disabled: {
        opacity: 0.5,
    },
});