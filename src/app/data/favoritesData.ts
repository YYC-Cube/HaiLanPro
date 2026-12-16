import { Product, ProductCategory } from '../../types';

export interface FavoriteItem {
  id: string;
  product: Product;
  addedAt: string;
  note?: string;
}

// Mock favorites data
export const MOCK_FAVORITES: FavoriteItem[] = [
  {
    id: 'fav-1',
    product: {
      id: 'wellness-001',
      name: 'LuxeVibe Pro Max',
      description: 'Premium smart vibrator with app control',
      price: 1299,
      originalPrice: 1599,
      rating: 4.9,
      reviewCount: 384,
      image: 'https://images.unsplash.com/photo-1594549857-73530bd14997?w=800&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1594549857-73530bd14997?w=800&auto=format&fit=crop'],
      category: ProductCategory.SMART,
      mainCategory: 'SMART',
      tag: '畅销',
      tags: ['畅销', '智能'],
      isPrivate: true,
      stockStatus: 'in_stock',
      features: ['App Control', 'Waterproof', 'USB-C Charging'],
      arEnabled: true,
      isSmart: true,
      matchScore: 92,
    },
    addedAt: '2026-01-15',
    note: 'Birthday gift idea',
  },
  {
    id: 'fav-2',
    product: {
      id: 'care-001',
      name: 'Intimate Care Set',
      description: 'Complete intimate hygiene care set',
      price: 299,
      originalPrice: 399,
      rating: 4.7,
      reviewCount: 156,
      image: 'https://images.unsplash.com/photo-1556228852-80e8d4e6bc4b?w=800&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1556228852-80e8d4e6bc4b?w=800&auto=format&fit=crop'],
      category: ProductCategory.CARE,
      mainCategory: 'CARE',
      tag: '新品',
      tags: ['新品', '有机'],
      isPrivate: true,
      stockStatus: 'in_stock',
      features: ['Organic', 'pH Balanced', 'Dermatologist Tested'],
      arEnabled: false,
      isNew: true,
      matchScore: 85,
    },
    addedAt: '2026-01-20',
  },
  {
    id: 'fav-3',
    product: {
      id: 'lube-001',
      name: 'Premium Lubricant',
      description: 'Silky smooth premium lubricant',
      price: 149,
      rating: 4.8,
      reviewCount: 892,
      image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop'],
      category: ProductCategory.INTIMACY,
      mainCategory: 'PLAY',
      tag: '热销',
      tags: ['热销', '高评分'],
      isPrivate: true,
      stockStatus: 'in_stock',
      features: ['Water-based', 'Long-lasting', 'Non-sticky'],
      arEnabled: false,
      matchScore: 88,
    },
    addedAt: '2026-01-18',
  },
];

// Helper function to check if a product is favorited
export function isFavorited(productId: string, favorites: FavoriteItem[]): boolean {
  return favorites.some(fav => fav.product.id === productId);
}

// Helper function to toggle favorite
export function toggleFavorite(
  productId: string, 
  product: Product, 
  favorites: FavoriteItem[]
): FavoriteItem[] {
  const isFav = isFavorited(productId, favorites);
  
  if (isFav) {
    return favorites.filter(fav => fav.product.id !== productId);
  } else {
    const newFavorite: FavoriteItem = {
      id: `fav-${Date.now()}`,
      product,
      addedAt: new Date().toISOString().split('T')[0],
    };
    return [...favorites, newFavorite];
  }
}