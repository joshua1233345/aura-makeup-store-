export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: 'Lipstick' | 'Foundation' | 'Eyeshadow' | 'Skincare' | 'Blush';
  image: string;
  description: string;
  rating: number;
  reviews: number;
  shades?: string[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedShade?: string;
}
