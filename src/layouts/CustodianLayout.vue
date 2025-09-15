<template>
  <div class="custodian-layout">
    <router-view />
    
    <!-- 底部导航栏 -->
    <van-tabbar 
      v-model="activeTab" 
      @change="onTabChange"
      fixed
      placeholder
      border
    >
      <van-tabbar-item icon="home-o" to="/custodian">
        首页
      </van-tabbar-item>
      <van-tabbar-item icon="shield-o" to="/custodian/custody">
        托管
      </van-tabbar-item>
      <van-tabbar-item icon="eye-o" to="/custodian/transactions">
        监控
      </van-tabbar-item>
      <van-tabbar-item icon="warning-o" to="/custodian/risk">
        风控
      </van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const activeTab = ref(0)

const tabRoutes = [
  '/custodian',
  '/custodian/custody', 
  '/custodian/transactions',
  '/custodian/risk'
]

// 监听路由变化，更新活跃tab
watch(() => route.path, (newPath) => {
  const index = tabRoutes.findIndex(path => newPath.startsWith(path))
  if (index !== -1) {
    activeTab.value = index
  }
}, { immediate: true })

const onTabChange = (index) => {
  router.push(tabRoutes[index])
}
</script>

<style scoped>
.custodian-layout {
  min-height: 100vh;
  background: #f8f9fa;
  padding-bottom: 50px;
}
</style>