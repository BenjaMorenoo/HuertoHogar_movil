import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Lazy initialize DB only on native platforms. On web we'll fallback to AsyncStorage.
let db: any = null;

function ensureDb() {
  if (db) return db;
  if (Platform.OS === 'web') return null;
    try {
      // use eval to obtain require at runtime so the bundler cannot statically analyze this import
      // eslint-disable-next-line no-eval
      const req = eval('require');
      const SQLite = req('expo-sqlite');
    db = (SQLite as any).openDatabase ? (SQLite as any).openDatabase('huertohogar.db') : (SQLite as any).openDatabaseSync?.('huertohogar.db');
    return db;
  } catch (e) {
    db = null;
    return null;
  }
}

function execSqlAsync(sql: string, args: (string | number)[] = []): Promise<any> {
  const d = ensureDb();
  if (!d) return Promise.reject(new Error('SQLite not available'));
  return new Promise((resolve, reject) => {
    d.transaction((tx: any) => {
      tx.executeSql(
        sql,
        args,
        (_tx: any, result: any) => resolve(result),
        (_tx: any, err: any) => {
          reject(err);
          return false;
        }
      );
    });
  });
}

export async function initDB() {
  const d = ensureDb();
  if (!d) return; // nothing to init on web
  // Orders table
  await execSqlAsync(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);`);

  // Cart (single-row storage)
  await execSqlAsync(`CREATE TABLE IF NOT EXISTS cart (id INTEGER PRIMARY KEY NOT NULL, data TEXT NOT NULL);`);

  // Users table (store raw user JSON)
  await execSqlAsync(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);`);

  // Reviews: productId + createdAt as unique key
  await execSqlAsync(`CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, productId TEXT NOT NULL, data TEXT NOT NULL);`);
}

export async function saveOrder(order: { id: string; [k: string]: any }) {
  const d = ensureDb();
  const data = JSON.stringify(order);
  if (!d) {
    // fallback to AsyncStorage on web
    await AsyncStorage.setItem(`@huertohogar_order_${order.id}`, data);
    return;
  }
  await execSqlAsync('REPLACE INTO orders (id, data) VALUES (?, ?);', [order.id, data]);
}

export async function getOrder(orderId: string): Promise<any | null> {
  const d = ensureDb();
  if (!d) {
    const raw = await AsyncStorage.getItem(`@huertohogar_order_${orderId}`);
    return raw ? JSON.parse(raw) : null;
  }
  const res = await execSqlAsync('SELECT data FROM orders WHERE id = ? LIMIT 1;', [orderId]);
  if (res.rows.length > 0) {
    try {
      return JSON.parse(res.rows.item(0).data);
    } catch {
      return null;
    }
  }
  return null;
}

export async function saveCart(items: any[]) {
  const d = ensureDb();
  const data = JSON.stringify(items);
  if (!d) {
    await AsyncStorage.setItem('@huertohogar_cart_v1', data);
    return;
  }
  // upsert single row with id=1
  await execSqlAsync('REPLACE INTO cart (id, data) VALUES (1, ?);', [data]);
}

export async function getCart(): Promise<any[] | null> {
  const d = ensureDb();
  if (!d) {
    const raw = await AsyncStorage.getItem('@huertohogar_cart_v1');
    return raw ? JSON.parse(raw) : null;
  }
  const res = await execSqlAsync('SELECT data FROM cart WHERE id = 1 LIMIT 1;');
  if (res.rows.length > 0) {
    try {
      return JSON.parse(res.rows.item(0).data);
    } catch {
      return null;
    }
  }
  return null;
}

export async function saveReview(productId: string, review: any) {
  const d = ensureDb();
  const data = JSON.stringify(review);
  if (!d) {
    // fallback: store reviews array per product in AsyncStorage
    const key = `@huertohogar_reviews_${productId}`;
    try {
      const raw = await AsyncStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift(review);
      await AsyncStorage.setItem(key, JSON.stringify(arr));
    } catch {}
    return;
  }
  await execSqlAsync('INSERT INTO reviews (productId, data) VALUES (?, ?);', [productId, data]);
}

export async function getReviews(productId: string): Promise<any[]> {
  const d = ensureDb();
  if (!d) {
    const key = `@huertohogar_reviews_${productId}`;
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  const res = await execSqlAsync('SELECT data FROM reviews WHERE productId = ? ORDER BY id DESC;', [productId]);
  const out: any[] = [];
  for (let i = 0; i < res.rows.length; i++) {
    try {
      out.push(JSON.parse(res.rows.item(i).data));
    } catch {
      // skip
    }
  }
  return out;
}

// Simple migration helpers (move AsyncStorage -> SQLite)

export async function migrateOrdersFromAsyncStorage() {
  try {
    const idx = await AsyncStorage.getItem('@huertohogar_orders_index');
    if (!idx) return;
    const arr = JSON.parse(idx) as Array<{ id: string; createdAt: string }>;
    for (const it of arr) {
      const key = `@huertohogar_order_${it.id}`;
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        try {
          const obj = JSON.parse(raw);
          await saveOrder(obj);
        } catch {}
      }
    }
  } catch (e) {
    // ignore migration errors
  }
}

export async function migrateCartFromAsyncStorage() {
  try {
    const raw = await AsyncStorage.getItem('@huertohogar_cart_v1');
    if (raw) {
      const items = JSON.parse(raw);
      await saveCart(items);
    }
  } catch (e) {}
}

export async function migrateAll() {
  await initDB();
  await migrateOrdersFromAsyncStorage();
  await migrateCartFromAsyncStorage();
}

// Users helpers
export async function saveUser(user: { id: string; [k: string]: any }) {
  const d = ensureDb();
  const data = JSON.stringify(user);
  if (!d) {
    // fallback to AsyncStorage users list
    try {
      const raw = await AsyncStorage.getItem('@huertohogar_users_v1');
      const arr = raw ? JSON.parse(raw) : [];
      const idx = arr.findIndex((u: any) => u.id === user.id);
      if (idx === -1) arr.push(user);
      else arr[idx] = user;
      await AsyncStorage.setItem('@huertohogar_users_v1', JSON.stringify(arr));
    } catch {}
    return;
  }
  await execSqlAsync('REPLACE INTO users (id, data) VALUES (?, ?);', [user.id, data]);
}

export async function getAllUsers(): Promise<any[]> {
  const d = ensureDb();
  if (!d) {
    try {
      const raw = await AsyncStorage.getItem('@huertohogar_users_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  const res = await execSqlAsync('SELECT data FROM users;');
  const out: any[] = [];
  for (let i = 0; i < res.rows.length; i++) {
    try {
      out.push(JSON.parse(res.rows.item(i).data));
    } catch {
      // skip
    }
  }
  return out;
}

export async function deleteUser(userId: string) {
  const d = ensureDb();
  if (!d) {
    try {
      const raw = await AsyncStorage.getItem('@huertohogar_users_v1');
      const arr = raw ? JSON.parse(raw) : [];
      const next = arr.filter((u: any) => u.id !== userId);
      await AsyncStorage.setItem('@huertohogar_users_v1', JSON.stringify(next));
    } catch {}
    return;
  }
  await execSqlAsync('DELETE FROM users WHERE id = ?;', [userId]);
}
