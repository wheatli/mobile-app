<template>
  <div class="settlement-page">
    <van-nav-bar title="资金清算" />
    
    <div class="settlement-summary">
      <van-cell-group>
        <van-cell title="今日清算金额" value="1,250.5万元" />
        <van-cell title="待清算笔数" value="23笔" />
        <van-cell title="清算状态" value="进行中" />
      </van-cell-group>
    </div>

    <div class="settlement-list">
      <van-list>
        <van-cell
          v-for="item in settlementItems"
          :key="item.id"
          :title="item.description"
          :label="item.time"
          :value="`${item.amount}万元`"
        />
      </van-list>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const settlementItems = ref([
  { id: 1, description: '申购资金入账', amount: 500, time: '09:30' },
  { id: 2, description: '赎回资金出账', amount: 300, time: '10:15' },
  { id: 3, description: '管理费扣除', amount: 15.5, time: '11:00' }
])
</script>

<style scoped>
.settlement-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.settlement-summary {
  margin: 16px;
}

.settlement-list {
  padding: 0 16px;
}
</style>