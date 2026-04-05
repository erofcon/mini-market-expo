import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import MapView, { Marker, Polyline, UrlTile } from 'react-native-maps';
import * as Location from 'expo-location';
import { useTheme } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { DEMO_STORE } from '../constants';
import { useDrivingRoute } from '../hooks';
import { Coordinates } from '../types';

function formatDistance(meters: number) {
    if (meters < 1000) {
        return `${Math.round(meters)} м`;
    }

    return `${(meters / 1000).toFixed(1)} км`;
}

function formatDuration(seconds: number) {
    const totalMinutes = Math.round(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) {
        return `${totalMinutes} мин`;
    }

    return `${hours} ч ${minutes} мин`;
}

function toCoordinates(
    coords: Location.LocationObjectCoords
): Coordinates {
    return {
        latitude: coords.latitude,
        longitude: coords.longitude,
    };
}

export function MapScreen() {
    const { colors } = useTheme();

    // ref нужен, чтобы программно управлять картой:
    // например fitToCoordinates или animateToRegion
    const mapRef = useRef<MapView | null>(null);

    // Текущее местоположение пользователя
    const [origin, setOrigin] = useState<Coordinates | null>(null);

    // Сообщение об ошибке геолокации
    const [locationError, setLocationError] = useState<string | null>(null);

    // Наша фиксированная точка назначения
    const destination = DEMO_STORE.coordinate;

    // React Query-хук для маршрута
    const routeQuery = useDrivingRoute(origin, destination);

    // Показываем локальный loading, пока координаты еще не получены
    const isResolvingLocation = !origin && !locationError;

    async function refreshLocation() {
        try {
            setLocationError(null);

            // Проверяем permission
            let permission = await Location.getForegroundPermissionsAsync();

            if (permission.status !== 'granted') {
                permission = await Location.requestForegroundPermissionsAsync();
            }

            if (permission.status !== 'granted') {
                setLocationError(
                    'Нет доступа к геопозиции. Разреши доступ к локации в Expo Go.'
                );
                return;
            }

            // Получаем текущую позицию
            const currentPosition = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            setOrigin(toCoordinates(currentPosition.coords));
        } catch {
            setLocationError('Не удалось определить текущее местоположение');
        }
    }

    useEffect(() => {
        let subscription: Location.LocationSubscription | null = null;
        let isMounted = true;

        (async () => {
            try {
                const permission = await Location.requestForegroundPermissionsAsync();

                if (permission.status !== 'granted') {
                    if (isMounted) {
                        setLocationError(
                            'Нет доступа к геопозиции. Без этого маршрут не построится.'
                        );
                    }
                    return;
                }

                // Берём стартовую точку один раз
                const currentPosition = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });

                if (isMounted) {
                    setOrigin(toCoordinates(currentPosition.coords));
                }

                // Подписываемся на дальнейшие изменения позиции.
                // Это полезно, если пользователь движется.
                subscription = await Location.watchPositionAsync(
                    {
                        accuracy: Location.Accuracy.Balanced,
                        distanceInterval: 10,
                        timeInterval: 5000,
                    },
                    (location) => {
                        if (!isMounted) return;
                        setOrigin(toCoordinates(location.coords));
                    }
                );
            } catch {
                if (isMounted) {
                    setLocationError('Ошибка при получении геопозиции');
                }
            }
        })();

        return () => {
            isMounted = false;
            subscription?.remove();
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current) return;

        // Если маршрут уже есть — фокусируемся на нём.
        if (routeQuery.data?.points?.length) {
            mapRef.current.fitToCoordinates(routeQuery.data.points, {
                edgePadding: {
                    top: 100,
                    right: 50,
                    bottom: 220,
                    left: 50,
                },
                animated: true,
            });

            return;
        }

        // Если маршрута еще нет, но есть старт и финиш —
        // показываем обе точки.
        if (origin) {
            mapRef.current.fitToCoordinates([origin, destination], {
                edgePadding: {
                    top: 100,
                    right: 50,
                    bottom: 220,
                    left: 50,
                },
                animated: true,
            });

            return;
        }

        // Если есть только точка магазина — центрируемся на ней.
        mapRef.current.animateToRegion(
            {
                latitude: destination.latitude,
                longitude: destination.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
            },
            600
        );
    }, [origin, destination, routeQuery.data]);

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFill}
                initialRegion={{
                    latitude: destination.latitude,
                    longitude: destination.longitude,
                    latitudeDelta: 0.08,
                    longitudeDelta: 0.08,
                }}
                // На Android можно скрыть базовую подложку и оставить только OSM tiles.
                // На iOS в Expo Go поведение зависит от provider, поэтому оставляем standard.
                mapType={Platform.OS === 'android' ? 'none' : 'standard'}
                showsCompass
                showsUserLocation={Boolean(origin)}
                showsMyLocationButton
            >
                {/* OSM tiles */}
                <UrlTile
                    urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maximumZ={19}
                />

                {/* Маркер магазина */}
                <Marker
                    coordinate={destination}
                    title={DEMO_STORE.title}
                    description={DEMO_STORE.description}
                />

                {/* Маркер пользователя */}
                {origin ? (
                    <Marker
                        coordinate={origin}
                        title="Вы сейчас здесь"
                        pinColor="#2563eb"
                    />
                ) : null}

                {/* Линия маршрута */}
                {routeQuery.data?.points?.length ? (
                    <Polyline
                        coordinates={routeQuery.data.points}
                        strokeColor={colors.primary}
                        strokeWidth={4}
                    />
                ) : null}
            </MapView>

            {/* Overlay UI поверх карты */}
            <SafeAreaView pointerEvents="box-none" style={StyleSheet.absoluteFill}>
                <View style={styles.topPanelWrap}>
                    <View
                        style={[
                            styles.panel,
                            { backgroundColor: colors.card, borderColor: colors.border },
                        ]}
                    >
                        <Text style={[styles.panelTitle, { color: colors.text }]}>
                            Карта и маршрут
                        </Text>

                        <Text style={[styles.panelText, { color: colors.text }]}>
                            Точка назначения: {DEMO_STORE.title}
                        </Text>

                        {isResolvingLocation ? (
                            <View style={styles.inlineRow}>
                                <ActivityIndicator />
                                <Text style={[styles.panelText, { color: colors.text }]}>
                                    Определяем ваше местоположение...
                                </Text>
                            </View>
                        ) : null}

                        {locationError ? (
                            <Text style={styles.errorText}>{locationError}</Text>
                        ) : null}

                        {routeQuery.isLoading ? (
                            <View style={styles.inlineRow}>
                                <ActivityIndicator />
                                <Text style={[styles.panelText, { color: colors.text }]}>
                                    Строим маршрут...
                                </Text>
                            </View>
                        ) : null}

                        {routeQuery.isError ? (
                            <Text style={styles.errorText}>
                                Не удалось построить маршрут
                            </Text>
                        ) : null}

                        {routeQuery.data ? (
                            <>
                                <Text style={[styles.panelText, { color: colors.text }]}>
                                    Расстояние: {formatDistance(routeQuery.data.distanceMeters)}
                                </Text>

                                <Text style={[styles.panelText, { color: colors.text }]}>
                                    Время в пути: {formatDuration(routeQuery.data.durationSeconds)}
                                </Text>
                            </>
                        ) : null}
                    </View>
                </View>

                <View style={styles.bottomPanelWrap}>
                    <View
                        style={[
                            styles.panel,
                            { backgroundColor: colors.card, borderColor: colors.border },
                        ]}
                    >
                        <AppButton title="Обновить геопозицию" onPress={() => void refreshLocation()} />

                        <View style={{ height: 10 }} />

                        <AppButton
                            title="Построить маршрут заново"
                            variant="outline"
                            onPress={() => void routeQuery.refetch()}
                            disabled={!origin}
                        />
                    </View>
                </View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    topPanelWrap: {
        padding: 16,
    },
    bottomPanelWrap: {
        marginTop: 'auto',
        padding: 16,
    },
    panel: {
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        gap: 8,
    },
    panelTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    panelText: {
        fontSize: 14,
    },
    inlineRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 13,
        fontWeight: '500',
    },
});