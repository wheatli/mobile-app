<template>
  <div class="customer-management-page">
    <van-nav-bar title="客户管理" />
    
    <div class="customer-list">
      <van-list>
        <van-cell
          v-for="customer in customers"
          :key="customer.id"
          :title="customer.name"
          :label="customer.phone"
          :value="customer.status"
          is-link
        />
      </van-list>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const customers = ref([
  { id: 1, name: '张先生', phone: '138****5678', status: '活跃' },
  { id: 2, name: '李女士', phone: '139****1234', status: '活跃' },
  { id: 3, name: '王先生', phone: '136****9876', status: '待激活' }
])
</script>

<style scoped>
.customer-management-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.customer-list {
  padding: 16px;
}
</style>