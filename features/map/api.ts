import { ENV } from '@/lib/env';
import { Coordinates, RouteInfo } from './types';

// Типы ответа OSRM.
// Нам не нужен весь ответ, только то, что реально используем.
type OsrmResponse = {
    code: string;
    routes: Array<{
        distance: number;
        duration: number;
        geometry: {
            // OSRM в geojson-формате возвращает координаты как [longitude, latitude]
            coordinates: [number, number][];
        };
    }>;
};

export async function getDrivingRoute(
    from: Coordinates,
    to: Coordinates
): Promise<RouteInfo> {
    // OSRM ожидает координаты в порядке lon,lat
    const url =
        `${ENV.ROUTING_API_URL}/route/v1/driving/` +
        `${from.longitude},${from.latitude};${to.longitude},${to.latitude}` +
        `?overview=full&geometries=geojson`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Не удалось построить маршрут: ${response.status}`);
    }

    const data = (await response.json()) as OsrmResponse;

    if (data.code !== 'Ok' || !data.routes?.length) {
        throw new Error('Маршрут не найден');
    }

    const route = data.routes[0];

    return {
        distanceMeters: route.distance,
        durationSeconds: route.duration,

        // Преобразуем [lon, lat] -> { latitude, longitude }
        points: route.geometry.coordinates.map(([longitude, latitude]) => ({
            latitude,
            longitude,
        })),
    };
}