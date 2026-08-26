import { create } from 'zustand';
import * as Crypto from 'expo-crypto';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isSubmitting: boolean;
  authError: string | null;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: UserRole, warehouseId: string) => Promise<boolean>;
  logout: () => void;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
}

const mockUsers: User[] = [
  {
    id: 'usr-001',
    email: 'manager@warehouse.com',
    name: 'Sarah Chen',
    role: 'manager',
    warehouseId: 'wh-001',
    phone: '+1 555-0123',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    createdAt: new Date('2023-01-15'),
  },
  {
    id: 'usr-002',
    email: 'supervisor@warehouse.com',
    name: 'Marcus Johnson',
    role: 'supervisor',
    warehouseId: 'wh-001',
    phone: '+1 555-0124',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    createdAt: new Date('2023-03-20'),
  },
  {
    id: 'usr-003',
    email: 'staff@warehouse.com',
    name: 'Emily Rodriguez',
    role: 'staff',
    warehouseId: 'wh-001',
    phone: '+1 555-0125',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    createdAt: new Date('2023-06-10'),
  },
];

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isSubmitting: false,
  authError: null,

  login: async (email: string, password: string, role: UserRole): Promise<boolean> => {
    set({ isSubmitting: true, authError: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const user = mockUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role
      );

      if (!user) {
        set({ authError: 'Invalid credentials. Please check your email, password, and role.', isSubmitting: false });
        return false;
      }

      if (password.length < 6) {
        set({ authError: 'Password must be at least 6 characters.', isSubmitting: false });
        return false;
      }

      set({ user, isAuthenticated: true, authError: null, isSubmitting: false });
      return true;
    } catch (error) {
      set({ authError: 'An unexpected error occurred. Please try again.', isSubmitting: false });
      return false;
    }
  },

  signup: async (name: string, email: string, password: string, role: UserRole, warehouseId: string): Promise<boolean> => {
    set({ isSubmitting: true, authError: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const existingUser = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        set({ authError: 'An account with this email already exists.', isSubmitting: false });
        return false;
      }

      if (password.length < 6) {
        set({ authError: 'Password must be at least 6 characters.', isSubmitting: false });
        return false;
      }

      const newUser: User = {
        id: Crypto.randomUUID(),
        email,
        name,
        role,
        warehouseId,
        phone: '',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2563eb&color=fff&size=200`,
        createdAt: new Date(),
      };

      mockUsers.push(newUser);
      set({ user: newUser, isAuthenticated: true, authError: null, isSubmitting: false });
      return true;
    } catch (error) {
      set({ authError: 'Registration failed. Please try again.', isSubmitting: false });
      return false;
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, authError: null });
  },

  initializeAuth: async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      set({ isInitializing: false });
    } catch (error) {
      set({ isInitializing: false });
    }
  },

  clearError: () => {
    set({ authError: null });
  },
}));