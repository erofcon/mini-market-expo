import { KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Screen } from '@/components/ui/Screen';
import { AppInput } from '@/components/ui/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { useSessionStore } from '@/store/session.store';

// Схема валидации формы
const loginSchema = z.object({
    email: z.string().email('Некорректный email'),
    password: z.string().min(6, 'Минимум 6 символов'),
});

// Тип формы автоматически выводится из схемы
type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginScreen() {
    const { colors } = useTheme();
    const login = useSessionStore((state) => state.login);

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: 'demo@example.com',
            password: '123456',
        },
    });

    const onSubmit = async (values: LoginFormValues) => {
        // В демо просто записываем email в store.
        // В реальном проекте здесь был бы API-запрос на авторизацию.
        login(values.email);

        // Закрываем модалку и возвращаемся назад
        router.back();
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Screen scroll contentContainerStyle={styles.content}>
                <Text style={[styles.title, { color: colors.text }]}>Вход</Text>

                <Controller
                    control={control}
                    name="email"
                    render={({ field: { value, onChange, onBlur } }) => (
                        <AppInput
                            label="Email"
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            error={errors.email?.message}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="password"
                    render={({ field: { value, onChange, onBlur } }) => (
                        <AppInput
                            label="Пароль"
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                            secureTextEntry
                            error={errors.password?.message}
                        />
                    )}
                />

                <AppButton
                    title={isSubmitting ? 'Входим...' : 'Войти'}
                    onPress={handleSubmit(onSubmit)}
                />
            </Screen>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    content: {
        justifyContent: 'center',
        flexGrow: 1,
        gap: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
});