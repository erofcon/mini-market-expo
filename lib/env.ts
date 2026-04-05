// Здесь мы централизуем доступ к переменным окружения.
// Это удобнее, чем в каждом файле писать process.env...
export const ENV = {
    // Если переменная не задана, используем fallback.
    // Это полезно для локальной разработки.
    API_URL: process.env.EXPO_PUBLIC_API_URL ?? 'https://dummyjson.com',

    // Отдельный endpoint для построения маршрута.
    // В демо используем публичный OSRM server.
    ROUTING_API_URL:
        process.env.EXPO_PUBLIC_ROUTING_API_URL ??
        'https://router.project-osrm.org',
};