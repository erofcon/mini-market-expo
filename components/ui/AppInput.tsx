import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '@react-navigation/native';

type Props = TextInputProps & {
    label: string;
    error?: string;
};

export function AppInput({ label, error, ...props }: Props) {
    const { colors } = useTheme();

    return (
        <View style={styles.wrapper}>
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>

            <TextInput
                {...props}
                style={[
                    styles.input,
                    {
                        color: colors.text,
                        borderColor: error ? '#ef4444' : colors.border,
                        backgroundColor: colors.card,
                    },
                ]}
                placeholderTextColor="#9ca3af"
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
    },
    input: {
        minHeight: 48,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
    },
    error: {
        fontSize: 12,
        color: '#ef4444',
    },
});