import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  // 基金管理人路由
  {
    path: '/fund-manager',
    component: () => import('@/layouts/FundManagerLayout.vue'),
    meta: { requiresAuth: true, role: 'fund-manager' },
    children: [
      {
        path: '',
        name: 'FundManagerDashboard',
        component: () => import('@/views/fund-manager/Dashboard.vue')
      },
      {
        path: 'create-fund',
        name: 'CreateFund',
        component: () => import('@/views/fund-manager/CreateFund.vue')
      },
      {
        path: 'funds',
        name: 'FundList',
        component: () => import('@/views/fund-manager/FundList.vue')
      },
      {
        path: 'funds/:id',
        name: 'FundDetail',
        component: () => import('@/views/fund-manager/FundDetail.vue')
      },
      {
        path: 'investors',
        name: 'InvestorManagement',
        component: () => import('@/views/fund-manager/InvestorManagement.vue')
      }
    ]
  },
  // 分销商路由
  {
    path: '/distributor',
    component: () => import('@/layouts/DistributorLayout.vue'),
    meta: { requiresAuth: true, role: 'distributor' },
    children: [
      {
        path: '',
        name: 'DistributorDashboard',
        component: () => import('@/views/distributor/Dashboard.vue')
      },
      {
        path: 'products',
        name: 'ProductList',
        component: () => import('@/views/distributor/ProductList.vue')
      },
      {
        path: 'products/:id',
        name: 'ProductDetail',
        component: () => import('@/views/distributor/ProductDetail.vue')
      },
      {
        path: 'subscribe/:id',
        name: 'Subscribe',
        component: () => import('@/views/distributor/Subscribe.vue')
      },
      {
        path: 'redeem/:id',
        name: 'Redeem',
        component: () => import('@/views/distributor/Redeem.vue')
      },
      {
        path: 'customers',
        name: 'CustomerManagement',
        component: () => import('@/views/distributor/CustomerManagement.vue')
      },
      {
        path: 'sales',
        name: 'SalesData',
        component: () => import('@/views/distributor/SalesData.vue')
      }
    ]
  },
  // 托管方路由
  {
    path: '/custodian',
    component: () => import('@/layouts/CustodianLayout.vue'),
    meta: { requiresAuth: true, role: 'custodian' },
    children: [
      {
        path: '',
        name: 'CustodianDashboard',
        component: () => import('@/views/custodian/Dashboard.vue')
      },
      {
        path: 'custody',
        name: 'CustodyManagement',
        component: () => import('@/views/custodian/CustodyManagement.vue')
      },
      {
        path: 'transactions',
        name: 'TransactionMonitoring',
        component: () => import('@/views/custodian/TransactionMonitoring.vue')
      },
      {
        path: 'risk',
        name: 'RiskControl',
        component: () => import('@/views/custodian/RiskControl.vue')
      },
      {
        path: 'settlement',
        name: 'Settlement',
        component: () => import('@/views/custodian/Settlement.vue')
      },
      {
        path: 'compliance',
        name: 'ComplianceAudit',
        component: () => import('@/views/custodian/ComplianceAudit.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.role && authStore.userRole !== to.meta.role) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router