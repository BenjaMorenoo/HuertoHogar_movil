import PRODUCTSDefault, { Product as DefaultProduct } from '@/data/products';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PRODUCTS_KEY = '@huertohogar_products_v1';

export type Product = DefaultProduct & { image?: string };

export async function initProducts(): Promise<Product[]> {
  try {
    const raw = await AsyncStorage.getItem(PRODUCTS_KEY);
    if (raw) return JSON.parse(raw) as Product[];
  } catch (e) {
    // ignore
  }
  // initialize with defaults
  const seeded = PRODUCTSDefault as Product[];
  try {
    await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(seeded));
  } catch (e) {
    // ignore
  }
  return seeded;
}

export async function getProducts(): Promise<Product[]> {
  return initProducts();
}

export async function saveProducts(products: Product[]) {
  await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export async function addProduct(p: Product) {
  const list = await getProducts();
  list.unshift(p);
  await saveProducts(list);
}

export async function updateProduct(id: string, changes: Partial<Product>) {
  const list = await getProducts();
  const idx = list.findIndex((x) => x.id === id);
  if (idx === -1) throw new Error('Product not found');
  list[idx] = { ...list[idx], ...changes };
  await saveProducts(list);
}

export async function deleteProduct(id: string) {
  let list = await getProducts();
  list = list.filter((x) => x.id !== id);
  await saveProducts(list);
}
