
import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

import DashboardView from '@/views/DashboardView.vue';
import TransactionsView from '@/views/TransactionsView.vue';
import TransactionDetailView from '@/views/TransactionDetailView.vue';
import BudgetsView from '@/views/BudgetsView.vue';
import GoalsView from '@/views/GoalsView.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import { useAuthStore } from '@/stores/auth';

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean;
    guestOnly?: boolean;
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { guestOnly: true },
  },
  {
    path: '/',
    name: 'dashboard',
    component: DashboardView,
    meta: { requiresAuth: true },
  },
  {
    path: '/transactions',
    name: 'transactions',
    component: TransactionsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/transactions/:id',
    name: 'transaction-detail',
    component: TransactionDetailView,
    meta: { requiresAuth: true },
  },
  {
    path: '/budgets',
    name: 'budgets',
    component: BudgetsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/goals',
    name: 'goals',
    component: GoalsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  // Restore the user from the saved token after a page refresh.
  if (localStorage.getItem('accessToken') && !auth.user) {
    await auth.fetchUser();
  }

  const isLoggedIn = auth.isAuthenticated();

  if (to.meta.requiresAuth && !isLoggedIn) {
    return { name: 'login' };
  }

  if (to.meta.guestOnly && isLoggedIn) {
    return { name: 'dashboard' };
  }

  return true;
});

export default router;
