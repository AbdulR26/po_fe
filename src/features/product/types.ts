export interface Product {
    id: number;
    name: string;
    sku: string;
    image?: string;
    current_stock: number;
    min_stock: number;
    category?: {
        name: string;
    };
    prices?: {
        amount: number;
    }[];
}