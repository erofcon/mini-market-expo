import { Coordinates } from './types';

export const DEMO_STORE: {
    id: string;
    title: string;
    description: string;
    coordinate: Coordinates;
} = {
    id: 'main-store',
    title: 'Mini Market',
    description: 'Демо-магазин / точка выдачи',
    // Пример: центр Москвы
    coordinate: {
        latitude: 55.751244,
        longitude: 37.618423,
    },
};