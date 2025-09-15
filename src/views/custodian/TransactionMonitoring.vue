<template>
  <div class="transaction-monitoring-page">
    <van-nav-bar title="交易监控" />
    
    <div class="monitoring-section">
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">156</div>
          <div class="stat-label">今日交易数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">1250</div>
          <div class="stat-label">交易金额(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">2</div>
          <div class="stat-label">异常交易</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">98.7%</div>
          <div class="stat-label">成功率</div>
        </div>
      </div>
    </div>

    <div class="transaction-list">
      <van-list>
        <van-cell
          v-for="transaction in transactions"
          :key="transaction.id"
          :title="transaction.type"
          :label="`${transaction.amount}万元 | ${transaction.time}`"
          :value="transaction.status"
        />
      </van-list>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const transactions = ref([
  { id: 1, type: '申购', amount: 50, time: '10:30', status: '成功' },
  { id: 2, type: '赎回', amount: 30, time: '11:15', status: '处理中' },
  { id: 3, type: '申购', amount: 100, time: '14:20', status: '成功' }
])
</script>

<style scoped>
.transaction-monitoring-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.monitoring-section {
  padding: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.stat-item {
  background: white;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #faad14;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.transaction-list {
  padding: 16px;
}
</style>