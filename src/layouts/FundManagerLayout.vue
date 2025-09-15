<template>
  <div class="fund-manager-layout">
    <router-view />
    
    <!-- 底部导航栏 -->
    <van-tabbar 
      v-model="activeTab" 
      @change="onTabChange"
      fixed
      placeholder
      border
    >
      <van-tabbar-item icon="home-o" to="/fund-manager">
        首页
      </van-tabbar-item>
      <van-tabbar-item icon="manager-o" to="/fund-manager/funds">
        基金管理
      </van-tabbar-item>
      <van-tabbar-item icon="contact" to="/fund-manager/investors">
        投资者
      </van-tabbar-item>
      <van-tabbar-item icon="add-o" to="/fund-manager/create-fund">
        创建基金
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
  '/fund-manager',
  '/fund-manager/funds', 
  '/fund-manager/investors',
  '/fund-manager/create-fund'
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
.fund-manager-layout {
  min-height: 100vh;
  background: #f8f9fa;
  padding-bottom: 50px; /* 为底部导航留出空间 */
}
</style>