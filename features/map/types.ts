// Универсальный тип координат для карты.
export type Coordinates = {
    latitude: number;
    longitude: number;
};

// Тип данных маршрута, который мы уже будем использовать в UI.
export type RouteInfo = {
    distanceMeters: number;
    durationSeconds: number;

    // Точки линии маршрута для Polyline.
    points: Coordinates[];
};