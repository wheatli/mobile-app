<template>
  <div class="login-page">
    <div class="container">
      <div class="login-header">
        <div class="logo">
          <van-icon name="shop-o" size="60" color="#1890ff" />
        </div>
        <h1 class="title">RWA发行平台</h1>
        <p class="subtitle">专业的实物资产代币化平台</p>
      </div>

      <div class="login-form">
        <van-form @submit="handleLogin">
          <van-cell-group inset>
            <van-field
              v-model="form.role"
              name="role"
              label="角色"
              placeholder="请选择登录角色"
              readonly
              is-link
              @click="showRoleSelector = true"
              :rules="[{ required: true, message: '请选择角色' }]"
            />
            <van-field
              v-model="form.username"
              name="username"
              label="用户名"
              placeholder="请输入用户名"
              :rules="[{ required: true, message: '请输入用户名' }]"
            />
            <van-field
              v-model="form.password"
              type="password"
              name="password"
              label="密码"
              placeholder="请输入密码"
              :rules="[{ required: true, message: '请输入密码' }]"
            />
          </van-cell-group>

          <div class="login-btn">
            <van-button
              type="primary"
              size="large"
              native-type="submit"
              :loading="loading"
              block
            >
              登录
            </van-button>
          </div>
        </van-form>

        <div class="demo-accounts">
          <h3>演示账号</h3>
          <div class="account-list">
            <div class="account-item" @click="fillDemoAccount('fund-manager')">
              <van-icon name="manager-o" />
              <span>基金管理人</span>
              <small>fund-manager / 123456</small>
            </div>
            <div class="account-item" @click="fillDemoAccount('distributor')">
              <van-icon name="shop-o" />
              <span>分销商</span>
              <small>distributor / 123456</small>
            </div>
            <div class="account-item" @click="fillDemoAccount('custodian')">
              <van-icon name="shield-o" />
              <span>托管方</span>
              <small>custodian / 123456</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 角色选择器 -->
    <van-action-sheet
      v-model:show="showRoleSelector"
      :actions="roleActions"
      @select="onRoleSelect"
      cancel-text="取消"
      title="选择登录角色"
    />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { showSuccessToast, showFailToast } from 'vant'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const showRoleSelector = ref(false)

const form = reactive({
  username: '',
  password: '',
  role: ''
})

const roleActions = [
  { name: '基金管理人', value: 'fund-manager', icon: 'manager-o' },
  { name: '分销商', value: 'distributor', icon: 'shop-o' },
  { name: '托管方', value: 'custodian', icon: 'shield-o' }
]

const fillDemoAccount = (role) => {
  form.username = role
  form.password = '123456'
  form.role = roleActions.find(r => r.value === role)?.name || ''
}

const onRoleSelect = (action) => {
  form.role = action.name
  showRoleSelector.value = false
}

const handleLogin = async () => {
  if (!form.username || !form.password || !form.role) {
    showFailToast('请填写完整信息')
    return
  }

  loading.value = true
  
  try {
    const roleValue = roleActions.find(r => r.name === form.role)?.value
    await authStore.login({
      username: form.username,
      password: form.password,
      role: roleValue
    })
    
    showSuccessToast('登录成功')
    
    // 根据角色跳转到对应的仪表板
    const dashboards = {
      'fund-manager': '/fund-manager',
      'distributor': '/distributor', 
      'custodian': '/custodian'
    }
    
    router.push(dashboards[roleValue] || '/dashboard')
  } catch (error) {
    showFailToast(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.container {
  width: 100%;
  max-width: 400px;
  background: white;
  border-radius: 16px;
  padding: 32px 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  margin-bottom: 16px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.subtitle {
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-bottom: 24px;
}

.login-btn {
  margin-top: 24px;
}

.demo-accounts {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.demo-accounts h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 16px;
  text-align: center;
}

.account-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.account-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.account-item:hover {
  background: #e3f2fd;
}

.account-item .van-icon {
  margin-right: 12px;
  color: #1890ff;
}

.account-item span {
  flex: 1;
  font-weight: 500;
}

.account-item small {
  color: #999;
  font-size: 12px;
}
</style>