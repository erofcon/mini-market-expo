import { useQuery } from '@tanstack/react-query';
import { getDrivingRoute } from './api';
import { Coordinates } from './types';

export function useDrivingRoute(
    origin: Coordinates | null,
    destination: Coordinates | null
) {
    return useQuery({
        queryKey: [
            'route',
            'driving',
            origin?.latitude,
            origin?.longitude,
            destination?.latitude,
            destination?.longitude,
        ],

        queryFn: () => {
            // Сюда мы попадём только если enabled=true,
            // но дополнительная защита не мешает.
            if (!origin || !destination) {
                throw new Error('Не хватает координат для построения маршрута');
            }

            return getDrivingRoute(origin, destination);
        },

        // Пока нет обеих точек — запрос не выполняем.
        enabled: Boolean(origin && destination),

        staleTime: 30_000,
    });
}