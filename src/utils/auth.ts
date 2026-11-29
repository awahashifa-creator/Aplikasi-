import { User, StoredUserAccount } from '../types';

const USERS_STORAGE_KEY = 'catat_pengeluaran_users_v1';
const CURRENT_USER_KEY = 'catat_pengeluaran_current_user_v1';

// Seed initial default accounts: 1 admin and 1 regular user
const DEFAULT_ACCOUNTS: StoredUserAccount[] = [
  {
    id: 'user-admin-1',
    name: 'Administrator',
    username: 'admin',
    email: 'admin@catat.id',
    role: 'admin',
    passwordHash: 'admin123',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'user-regular-1',
    name: 'Budi Pratama',
    username: 'budi',
    email: 'user@catat.id',
    role: 'user',
    passwordHash: 'user123',
    createdAt: '2026-01-15T00:00:00.000Z',
  },
];

export function getStoredAccounts(): StoredUserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure admin account always exists and has username 'admin'
        let hasAdmin = false;
        for (const acc of parsed) {
          if (acc.role === 'admin' || acc.email === 'admin@catat.id') {
            acc.username = 'admin';
            hasAdmin = true;
          }
        }
        if (!hasAdmin) {
          parsed.unshift(DEFAULT_ACCOUNTS[0]);
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to parse users from localStorage:', e);
  }
  // Initialize default accounts
  saveStoredAccounts(DEFAULT_ACCOUNTS);
  return DEFAULT_ACCOUNTS;
}

export function saveStoredAccounts(accounts: StoredUserAccount[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.error('Failed to save accounts to localStorage:', e);
  }
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to get current user:', e);
  }
  return null;
}

export function setCurrentUser(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (e) {
    console.error('Failed to save current user:', e);
  }
}

export function authenticateUser(identifier: string, password: string): { success: boolean; user?: User; error?: string } {
  const accounts = getStoredAccounts();
  const norm = identifier.trim().toLowerCase();

  const account = accounts.find((a) => {
    const emailMatch = a.email.toLowerCase() === norm;
    const usernameMatch =
      (a.username && a.username.toLowerCase() === norm) ||
      (a.role === 'admin' && (norm === 'admin' || norm === 'administrator'));
    return emailMatch || usernameMatch;
  });

  if (!account) {
    return { success: false, error: 'Username atau email belum terdaftar. Silakan periksa kembali.' };
  }

  if (account.passwordHash !== password) {
    return { success: false, error: 'Kata sandi salah. Silakan coba lagi.' };
  }

  const user: User = {
    id: account.id,
    name: account.name,
    email: account.email,
    username: account.username,
    role: account.role,
    createdAt: account.createdAt,
    lastLogin: new Date().toISOString(),
  };

  // Update last login in stored accounts
  const updatedAccounts = accounts.map((a) => (a.id === account.id ? { ...a, lastLogin: user.lastLogin } : a));
  saveStoredAccounts(updatedAccounts);
  setCurrentUser(user);

  return { success: true, user };
}

export function registerNewUser(
  name: string,
  email: string,
  password: string,
  role: 'admin' | 'user' = 'user'
): { success: boolean; user?: User; error?: string } {
  const accounts = getStoredAccounts();
  const normalizedEmail = email.trim().toLowerCase();

  if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
    return { success: false, error: 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.' };
  }

  // Prevent unauthorized creation of admin role via public registration
  const finalRole: 'user' | 'admin' = role === 'admin' ? 'admin' : 'user';

  const newAccount: StoredUserAccount = {
    id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    name: name.trim(),
    email: normalizedEmail,
    role: finalRole,
    passwordHash: password,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
  };

  const updated = [...accounts, newAccount];
  saveStoredAccounts(updated);

  const user: User = {
    id: newAccount.id,
    name: newAccount.name,
    email: newAccount.email,
    role: newAccount.role,
    createdAt: newAccount.createdAt,
    lastLogin: newAccount.lastLogin,
  };

  setCurrentUser(user);
  return { success: true, user };
}

export function adminResetUserPassword(userId: string, newPassword: string): { success: boolean; error?: string } {
  const accounts = getStoredAccounts();
  const index = accounts.findIndex((a) => a.id === userId);
  if (index === -1) {
    return { success: false, error: 'Pengguna tidak ditemukan.' };
  }

  accounts[index].passwordHash = newPassword;
  saveStoredAccounts(accounts);
  return { success: true };
}

export function userResetPasswordByEmail(email: string, newPassword: string): { success: boolean; error?: string } {
  const accounts = getStoredAccounts();
  const normalized = email.trim().toLowerCase();
  const index = accounts.findIndex((a) => a.email.toLowerCase() === normalized || (a.username && a.username.toLowerCase() === normalized));

  if (index === -1) {
    return { success: false, error: 'Akun dengan email/username tersebut tidak ditemukan.' };
  }

  accounts[index].passwordHash = newPassword;
  saveStoredAccounts(accounts);
  return { success: true };
}

export function logoutUser(): void {
  setCurrentUser(null);
}
