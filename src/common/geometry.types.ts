export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface Axis {
    start: 'x' | 'y';
    length: 'width' | 'height';
}
