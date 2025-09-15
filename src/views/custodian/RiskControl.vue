<template>
  <div class="risk-control-page">
    <van-nav-bar title="风险控制" />
    
    <div class="risk-overview">
      <div class="risk-level">
        <div class="level-indicator medium">
          <div class="level-circle"></div>
          <span>中等风险</span>
        </div>
      </div>
    </div>

    <div class="risk-items">
      <van-cell-group>
        <van-cell
          v-for="risk in riskItems"
          :key="risk.id"
          :title="risk.title"
          :label="risk.description"
          :value="risk.level"
          :value-class="getRiskClass(risk.level)"
        />
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const riskItems = ref([
  { id: 1, title: '流动性风险', description: '大额赎回可能影响流动性', level: '中等' },
  { id: 2, title: '市场风险', description: '市场波动风险处于可控范围', level: '低' },
  { id: 3, title: '信用风险', description: '底层资产信用质量良好', level: '低' },
  { id: 4, title: '操作风险', description: '发现异常交易模式', level: '高' }
])

const getRiskClass = (level) => {
  const classes = {
    '高': 'text-error',
    '中等': 'text-warning',
    '低': 'text-success'
  }
  return classes[level] || ''
}
</script>

<style scoped>
.risk-control-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.risk-overview {
  padding: 32px 16px;
  text-align: center;
  background: white;
  margin-bottom: 16px;
}

.risk-level {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.level-indicator {
  display: flex;
  align-items: center;
  gap: 12px;
}

.level-circle {
  width: 20px;
  height: 20px;
  border-radius: 50%;
}

.level-indicator.medium .level-circle {
  background: #faad14;
}

.risk-items {
  padding: 0 16px;
}

.text-error { color: #f5222d; }
.text-warning { color: #faad14; }
.text-success { color: #52c41a; }
</style>