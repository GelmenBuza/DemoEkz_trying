
export interface Notice {
    type: 'info' | 'warning' | 'error';
    title: string;
    message: string;
}