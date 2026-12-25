
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { authService } from '@/services/authService';
import type {
  User,
  LoginData,
  RegisterData,
} from '@/services/authService';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const isLoading = ref(false);

  const isAuthenticated = () => user.value !== null;
  const isAdmin = () => user.value?.role === 'ADMIN';

  async function login(data: LoginData) {
    isLoading.value = true;

    try {
      const response = await authService.login(data);
      localStorage.setItem('accessToken', response.accessToken);
      user.value = response.user;
    } finally {
      isLoading.value = false;
    }
  }

  async function register(data: RegisterData) {
    isLoading.value = true;

    try {
      const response = await authService.register(data);
      localStorage.setItem('accessToken', response.accessToken);
      user.value = response.user;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchUser() {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      user.value = null;
      return;
    }

    try {
      user.value = await authService.getProfile();
    } catch {
      logout();
    }
  }

  function logout() {
    localStorage.removeItem('accessToken');
    user.value = null;
  }

  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    fetchUser,
    logout,
  };
});

