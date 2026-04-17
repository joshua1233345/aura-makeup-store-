import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Silk Petal Lipstick',
    brand: 'Aura Bloom',
    price: 32,
    category: 'Lipstick',
    image: 'https://images.unsplash.com/photo-1586776977607-310e9c725c37?auto=format&fit=crop&q=80&w=800',
    description: 'A luxurious, long-wearing lipstick with a satin finish that feels like silk on your lips.',
    rating: 4.8,
    reviews: 124,
    shades: ['Rosewood', 'Crimson', 'Nude Sand', 'Berry Blast']
  },
  {
    id: '2',
    name: 'Radiant Dew Foundation',
    brand: 'Aura Bloom',
    price: 48,
    category: 'Foundation',
    image: 'https://images.unsplash.com/photo-1599733589046-10c005739ef0?auto=format&fit=crop&q=80&w=800',
    description: 'Ultra-lightweight foundation that provides buildable coverage and a natural, dewy glow.',
    rating: 4.9,
    reviews: 89,
    shades: ['Fair 01', 'Medium 12', 'Deep 25']
  },
  {
    id: '3',
    name: 'Moonlight Eyeshadow Palette',
    brand: 'Celestial Beauty',
    price: 54,
    category: 'Eyeshadow',
    image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=800',
    description: '12 highly pigmented shades ranging from shimmer to matte, inspired by the night sky.',
    rating: 4.7,
    reviews: 210
  },
  {
    id: '4',
    name: 'Botanical Night Serum',
    brand: 'Pure Earth',
    price: 65,
    category: 'Skincare',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800',
    description: 'Rejuvenating night serum infused with botanical extracts to repair and hydrate skin overnight.',
    rating: 4.9,
    reviews: 156
  },
  {
    id: '5',
    name: 'Velvet Cloud Blush',
    brand: 'Aura Bloom',
    price: 28,
    category: 'Blush',
    image: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&q=80&w=800',
    description: 'A soft, cream-to-powder blush that blends seamlessly for a natural flush.',
    rating: 4.6,
    reviews: 78,
    shades: ['Peach Fuzz', 'Coral Sun', 'Pink Peony']
  },
  {
    id: '6',
    name: 'Gilded Gleam Highlighter',
    brand: 'Celestial Beauty',
    price: 36,
    category: 'Skincare',
    image: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&q=80&w=800',
    description: 'A finely milled highlighter that captures light for an ethereal, multi-dimensional glow.',
    rating: 4.8,
    reviews: 95
  }
];
