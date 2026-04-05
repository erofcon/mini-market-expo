import { useQuery } from '@tanstack/react-query';
import { getProduct, getProducts } from './api';

// Хук для списка товаров.
export function useProducts() {
    return useQuery({
        // Уникальный ключ кэша.
        // React Query хранит данные именно по queryKey.
        queryKey: ['products'],

        // Функция, которая реально делает запрос.
        queryFn: getProducts,

        // Считаем данные "свежими" 60 секунд.
        // Пока они fresh, Query не будет лишний раз перезапрашивать их.
        staleTime: 60_000,
    });
}

// Хук для одного товара.
export function useProduct(id: number) {
    return useQuery({
        // Ключ включает id — это важно.
        // Иначе все детали товаров попадут в один и тот же cache entry.
        queryKey: ['products', id],

        // Запрос к конкретному товару.
        queryFn: () => getProduct(id),

        // Если id некорректный — запрос не выполняем.
        enabled: Number.isFinite(id),

        staleTime: 60_000,
    });
}