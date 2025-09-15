<template>
  <div class="dashboard-page">
    <div class="container">
      <van-nav-bar 
        title="RWA发行平台" 
        right-text="退出"
        @click-right="handleLogout"
      />
      
      <div class="user-info">
        <van-cell-group>
          <van-cell 
            :title="user?.name || '用户'"
            :label="user?.company || ''"
            :value="getRoleLabel(user?.role)"
            center
          />
        </van-cell-group>
      </div>

      <div class="quick-actions">
        <h3>快速入口</h3>
        <div class="action-grid">
          <div 
            v-for="action in roleActions"
            :key="action.path"
            class="action-item"
            @click="$router.push(action.path)"
          >
            <van-icon :name="action.icon" size="32" />
            <span>{{ action.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { showConfirmDialog } from 'vant'

const router = useRouter()
const authStore = useAuthStore()

const user = computed(() => authStore.user)

const roleActions = computed(() => {
  const role = user.value?.role
  
  const actions = {
    'fund-manager': [
      { name: '创建基金', path: '/fund-manager/create-fund', icon: 'add-o' },
      { name: '基金管理', path: '/fund-manager/funds', icon: 'manager-o' },
      { name: '投资者管理', path: '/fund-manager/investors', icon: 'contact' }
    ],
    'distributor': [
      { name: '产品展示', path: '/distributor/products', icon: 'shop-o' },
      { name: '客户管理', path: '/distributor/customers', icon: 'contact' },
      { name: '销售数据', path: '/distributor/sales', icon: 'bar-chart-o' }
    ],
    'custodian': [
      { name: '托管管理', path: '/custodian/custody', icon: 'shield-o' },
      { name: '交易监控', path: '/custodian/transactions', icon: 'eye-o' },
      { name: '风险控制', path: '/custodian/risk', icon: 'warning-o' }
    ]
  }
  
  return actions[role] || []
})

const getRoleLabel = (role) => {
  const labels = {
    'fund-manager': '基金管理人',
    'distributor': '分销商',
    'custodian': '托管方'
  }
  return labels[role] || role
}

const handleLogout = async () => {
  try {
    await showConfirmDialog({
      title: '确认退出',
      message: '确定要退出登录吗？'
    })
    
    authStore.logout()
    router.push('/login')
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: #f8f9fa;
}

.user-info {
  margin: 16px;
}

.quick-actions {
  margin: 16px;
}

.quick-actions h3 {
  margin-bottom: 16px;
  color: #333;
  font-size: 16px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.action-item {
  background: white;
  padding: 24px 16px;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.action-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.action-item .van-icon {
  display: block;
  margin: 0 auto 12px;
  color: #1890ff;
}

.action-item span {
  display: block;
  font-size: 14px;
  color: #333;
}
</style>