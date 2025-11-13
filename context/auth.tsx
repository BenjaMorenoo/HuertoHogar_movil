import { getAllUsers, initDB, saveUser } from '@/app/lib/sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

type User = {
  id: string;
  name: string;
  email: string;
  address?: string;
  phone?: string;
  isAdmin?: boolean;
  avatar?: string;
};


type RawUser = User & { passwordHash: string };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  register: (name: string, email: string, password: string, address?: string, phone?: string) => Promise<{ ok: boolean; message?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (
    payload: { name?: string; email?: string; password?: string; address?: string; phone?: string; avatar?: string }
  ) => Promise<{ ok: boolean; message?: string }>;
};

const USERS_KEY = '@huertohogar_users_v1';
const CURRENT_USER_KEY = '@huertohogar_current_user_v1';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function simpleHash(s: string) {
  // simple non-cryptographic hash (for local demo only)
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16);
}

// password policy helper
export function isValidPassword(p: string) {
  // must be between 6 and 8 characters and contain at least one symbol (non-alphanumeric)
  if (!p) return false;
  const re = /^(?=.*[^A-Za-z0-9]).{6,8}$/;
  return re.test(p);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const json = await AsyncStorage.getItem(CURRENT_USER_KEY);
        if (json) {
          setUser(JSON.parse(json));
        }
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function getUsers(): Promise<RawUser[]> {
    // try SQLite first
    try {
      await initDB();
      const fromDb = await getAllUsers();
      if (fromDb && fromDb.length) return fromDb as RawUser[];
    } catch (e) {
      // ignore and fallback to AsyncStorage
    }
    const raw = await AsyncStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  

  async function persistUsers(users: RawUser[]) {
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    try {
      await initDB();
      // save each user into SQLite (upsert)
      for (const u of users) {
        try {
          await saveUser(u);
        } catch {
          // ignore per-user save errors
        }
      }
    } catch (e) {
      // ignore sqlite init errors
    }
  }

  async function register(name: string, email: string, password: string, address?: string, phone?: string) {
    // validate password policy
    if (!isValidPassword(password)) {
      return { ok: false, message: 'La contraseña debe tener entre 6 y 8 caracteres y contener al menos un símbolo.' };
    }

    const users = await getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, message: 'El email ya está registrado' };
    }
    const id = `${Date.now()}`;
    const passwordHash = simpleHash(password + id);
    const newUser: RawUser = { id, name, email, passwordHash, address: address || '', phone: phone || '', avatar: '' };
    users.push(newUser);
    await persistUsers(users);
    // auto-login after register
    const publicUser: User = { id: newUser.id, name: newUser.name, email: newUser.email, address: newUser.address, phone: newUser.phone, avatar: newUser.avatar };
    setUser(publicUser);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
    try {
      await initDB();
      await saveUser(newUser);
    } catch {}
    return { ok: true };
  }

  async function login(email: string, password: string) {
    // admin backdoor credentials
    const ADMIN_EMAIL = 'trabajador@huertohogar.cl';
    const ADMIN_PASSWORD = 'huertohogar!';
    if (email.toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const publicUser: User = { id: 'admin', name: 'Trabajador HuertoHogar', email, isAdmin: true };
      setUser(publicUser);
      await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
      return { ok: true };
    }

    const users = await getUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { ok: false, message: 'Usuario no encontrado' };
    const hash = simpleHash(password + found.id);
    if (hash !== found.passwordHash) return { ok: false, message: 'Contraseña incorrecta' };
    const publicUser: User = { id: found.id, name: found.name, email: found.email, address: found.address || '', phone: found.phone || '', avatar: (found as any).avatar || '' };
    setUser(publicUser);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
    return { ok: true };
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  }

  async function updateProfile({ name, email, password, address, phone, avatar }: { name?: string; email?: string; password?: string; address?: string; phone?: string; avatar?: string }) {
    if (!user) return { ok: false, message: 'No authenticated' };
    const users = await getUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx === -1) return { ok: false, message: 'Usuario no encontrado' };

    // if email is changing, ensure uniqueness
    if (email && email.toLowerCase() !== users[idx].email.toLowerCase()) {
      if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return { ok: false, message: 'El email ya está en uso' };
      }
    }

    const updated: RawUser = { ...users[idx] };
    if (name) updated.name = name;
    if (email) updated.email = email;
    if (password) {
      if (!isValidPassword(password)) {
        return { ok: false, message: 'La contraseña debe tener entre 6 y 8 caracteres y contener al menos un símbolo.' };
      }
      updated.passwordHash = simpleHash(password + updated.id);
    }
    if (address !== undefined) updated.address = address;
    if (phone !== undefined) updated.phone = phone;
    if (avatar !== undefined) (updated as any).avatar = avatar;

    users[idx] = updated;
    await persistUsers(users);

    const publicUser: User = { id: updated.id, name: updated.name, email: updated.email, address: updated.address, phone: updated.phone, avatar: (updated as any).avatar };
    setUser(publicUser);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(publicUser));
    try {
      await initDB();
      await saveUser(updated);
    } catch {}
    return { ok: true };
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthProvider;
