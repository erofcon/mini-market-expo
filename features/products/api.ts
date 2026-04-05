import {ENV} from '@/lib/env';
import {Product} from './types';

// dummyjson возвращает объект вида { products: [...] },
// а не просто массив.
type ProductsResponse = {
    products: Product[];
};

// Универсальная функция запроса.
// Мы делаем её generic<T>, чтобы можно было типизировать ответ.
async function request<T>(path: string): Promise<T> {
    // Формируем полный URL.
    const response = await fetch(`${ENV.API_URL}${path}`);

    // Если статус не 2xx — считаем запрос неуспешным.
    if (!response.ok) {
        throw new Error(`Ошибка запроса: ${response.status}`);
    }

    // response.json() возвращает unknown/any-подобные данные,
    // поэтому мы приводим результат к T.
    return (await response.json()) as T;
}

// Получить список товаров.
export async function getProducts() {
    const data = await request<ProductsResponse>('/products');
    return data.products;
}

// Получить один товар по id.
export async function getProduct(id: number) {
    return request<Product>(`/products/${id}`);
}