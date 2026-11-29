import { CategoryDefinition } from '../types';

export const CATEGORIES_STORAGE_KEY = 'catat_pengeluaran_categories_v1';

export const DEFAULT_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    id: 'cat-default-1',
    name: 'Makanan & Minuman',
    isDefault: true,
    color: 'amber',
    description: 'Makanan pokok, minuman, jajan, restoran, dan kuliner',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-2',
    name: 'Transportasi',
    isDefault: true,
    color: 'sky',
    description: 'Bensin, ojek online, parkir, tol, dan tiket perjalanan',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-3',
    name: 'Belanja',
    isDefault: true,
    color: 'pink',
    description: 'Kebutuhan bulanan, pakaian, elektronik, dan keperluan pribadi',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-4',
    name: 'Tagihan & Utilitas',
    isDefault: true,
    color: 'amber',
    description: 'Listrik, air, internet/wifi, pulsa, dan sewa kos/rumah',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-5',
    name: 'Hiburan',
    isDefault: true,
    color: 'purple',
    description: 'Bioskop, game, langganan streaming, liburan, dan rekreasi',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-6',
    name: 'Kesehatan',
    isDefault: true,
    color: 'emerald',
    description: 'Obat, vitamin, dokter, apotek, dan asuransi kesehatan',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-7',
    name: 'Pendidikan',
    isDefault: true,
    color: 'cyan',
    description: 'Buku, kursus, spp, les pelatihan, dan perlengkapan studi',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-default-8',
    name: 'Lainnya',
    isDefault: true,
    color: 'slate',
    description: 'Pengeluaran umum atau yang belum terkategorikan secara spesifik',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const CATEGORY_COLOR_PRESETS: { id: string; label: string; bg: string; text: string; border: string; dot: string }[] = [
  { id: 'purple', label: 'Ungu (Purple)', bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30', dot: 'bg-purple-500' },
  { id: 'sky', label: 'Biru Muda (Sky)', bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/30', dot: 'bg-sky-500' },
  { id: 'emerald', label: 'Hijau (Emerald)', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-500' },
  { id: 'amber', label: 'Oranye Emas (Amber)', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', dot: 'bg-amber-500' },
  { id: 'rose', label: 'Merah Muda (Rose)', bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30', dot: 'bg-rose-500' },
  { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30', dot: 'bg-indigo-500' },
  { id: 'teal', label: 'Teal', bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/30', dot: 'bg-teal-500' },
  { id: 'pink', label: 'Pink', bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/30', dot: 'bg-pink-500' },
];

/**
 * Get all stored categories from localStorage or initialize with defaults
 */
export function getStoredCategories(): CategoryDefinition[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) {
      saveStoredCategories(DEFAULT_CATEGORY_DEFINITIONS);
      return DEFAULT_CATEGORY_DEFINITIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load categories from localStorage:', e);
  }
  return DEFAULT_CATEGORY_DEFINITIONS;
}

/**
 * Save categories to localStorage
 */
export function saveStoredCategories(categories: CategoryDefinition[]): void {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('catat_categories_changed', { detail: categories }));
    }
  } catch (e) {
    console.error('Failed to save categories to localStorage:', e);
  }
}

/**
 * Add a new category from Admin side for all users
 */
export function adminAddCategory(
  name: string,
  adminEmail: string,
  color: string = 'purple',
  description: string = ''
): { success: boolean; message: string; category?: CategoryDefinition; categories?: CategoryDefinition[] } {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return { success: false, message: 'Nama kategori tidak boleh kosong.' };
  }

  if (trimmedName.length > 30) {
    return { success: false, message: 'Nama kategori maksimal 30 karakter.' };
  }

  const currentCategories = getStoredCategories();
  const isDuplicate = currentCategories.some(
    (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
  );

  if (isDuplicate) {
    return { success: false, message: `Kategori "${trimmedName}" sudah ada di sistem.` };
  }

  const newCategory: CategoryDefinition = {
    id: `cat-custom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    name: trimmedName,
    isDefault: false,
    color,
    description: description.trim() || `Kategori kustom ditambahkan oleh admin ${adminEmail}`,
    createdBy: adminEmail,
    createdAt: new Date().toISOString(),
  };

  const updatedCategories = [...currentCategories, newCategory];
  saveStoredCategories(updatedCategories);

  return {
    success: true,
    message: `Kategori "${trimmedName}" berhasil ditambahkan dan kini dapat digunakan oleh semua pengguna!`,
    category: newCategory,
    categories: updatedCategories,
  };
}

/**
 * Delete a category by ID (both custom and default categories can be deleted by admin)
 */
export function adminDeleteCategory(
  categoryId: string
): { success: boolean; message: string; categories?: CategoryDefinition[] } {
  const currentCategories = getStoredCategories();
  const targetCategory = currentCategories.find((c) => c.id === categoryId);

  if (!targetCategory) {
    return { success: false, message: 'Kategori tidak ditemukan.' };
  }

  if (currentCategories.length <= 1) {
    return {
      success: false,
      message: 'Tidak dapat menghapus. Minimal harus ada 1 kategori aktif di sistem.',
    };
  }

  const updated = currentCategories.filter((c) => c.id !== categoryId);
  saveStoredCategories(updated);

  return {
    success: true,
    message: `Kategori "${targetCategory.name}" berhasil dihapus dari daftar sistem.`,
    categories: updated,
  };
}

/**
 * Reset custom categories back to system defaults
 */
export function adminResetCategories(): { success: boolean; message: string; categories: CategoryDefinition[] } {
  saveStoredCategories(DEFAULT_CATEGORY_DEFINITIONS);
  return {
    success: true,
    message: 'Daftar kategori berhasil direset kembali ke kategori standar sistem.',
    categories: DEFAULT_CATEGORY_DEFINITIONS,
  };
}
