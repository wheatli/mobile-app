<template>
  <div class="distributor-layout">
    <router-view />
    
    <!-- 底部导航栏 -->
    <van-tabbar 
      v-model="activeTab" 
      @change="onTabChange"
      fixed
      placeholder
      border
    >
      <van-tabbar-item icon="home-o" to="/distributor">
        首页
      </van-tabbar-item>
      <van-tabbar-item icon="shop-o" to="/distributor/products">
        产品
      </van-tabbar-item>
      <van-tabbar-item icon="contact" to="/distributor/customers">
        客户
      </van-tabbar-item>
      <van-tabbar-item icon="bar-chart-o" to="/distributor/sales">
        销售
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
  '/distributor',
  '/distributor/products', 
  '/distributor/customers',
  '/distributor/sales'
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
.distributor-layout {
  min-height: 100vh;
  background: #f8f9fa;
  padding-bottom: 50px;
}
</style>