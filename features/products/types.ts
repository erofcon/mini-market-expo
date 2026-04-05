// Это TypeScript-тип товара.
// Он описывает форму объекта, который приходит с API.

export type Product = {
    id: number;
    title: string;
    description: string;
    price: number;
    thumbnail: string;
    images: string[];
    category: string;
    rating: number;
};