import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token'))
  const userRole = ref(localStorage.getItem('userRole'))

  const isAuthenticated = computed(() => !!token.value)

  const login = async (credentials) => {
    try {
      // 模拟登录API调用
      const response = await mockLogin(credentials)
      
      user.value = response.user
      token.value = response.token
      userRole.value = response.user.role
      
      localStorage.setItem('token', response.token)
      localStorage.setItem('userRole', response.user.role)
      localStorage.setItem('user', JSON.stringify(response.user))
      
      return response
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    userRole.value = null
    
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('user')
  }

  const initAuth = () => {
    const storedUser = localStorage.getItem('user')
    if (storedUser && token.value) {
      user.value = JSON.parse(storedUser)
    }
  }

  return {
    user,
    token,
    userRole,
    isAuthenticated,
    login,
    logout,
    initAuth
  }
})

// 模拟登录API
async function mockLogin(credentials) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const { username, password, role } = credentials
      
      // 简单的模拟验证
      const users = {
        'fund-manager': {
          username: 'fund-manager',
          password: '123456',
          role: 'fund-manager',
          name: '张基金',
          company: '华夏基金管理有限公司'
        },
        'distributor': {
          username: 'distributor',
          password: '123456',
          role: 'distributor',
          name: '李分销',
          company: '招商证券股份有限公司'
        },
        'custodian': {
          username: 'custodian',
          password: '123456',
          role: 'custodian',
          name: '王托管',
          company: '中国银行股份有限公司'
        }
      }

      const user = users[username]
      if (user && user.password === password && user.role === role) {
        resolve({
          user,
          token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        })
      } else {
        reject(new Error('用户名、密码或角色错误'))
      }
    }, 1000)
  })
}