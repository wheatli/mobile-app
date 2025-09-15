<template>
  <div class="custody-management-page">
    <van-nav-bar title="托管管理" />
    
    <div class="custody-list">
      <van-cell-group>
        <van-cell
          v-for="fund in custodyFunds"
          :key="fund.id"
          :title="fund.name"
          :label="`托管资产: ${fund.assets}万元`"
          :value="fund.status"
          is-link
        />
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const custodyFunds = ref([
  { id: 1, name: '科技创新成长基金', assets: 5680.5, status: '正常' },
  { id: 2, name: '绿色能源投资基金', assets: 4320.8, status: '正常' },
  { id: 3, name: '新兴市场债券基金', assets: 3680.2, status: '预警' }
])
</script>

<style scoped>
.custody-management-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.custody-list {
  padding: 16px;
}
</style>