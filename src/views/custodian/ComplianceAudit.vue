<template>
  <div class="compliance-audit-page">
    <van-nav-bar title="合规审计" />
    
    <div class="compliance-status">
      <van-cell-group>
        <van-cell title="合规状态" value="正常" value-class="text-success" />
        <van-cell title="最后检查时间" value="2024-09-15 15:30" />
        <van-cell title="待处理事项" value="2项" value-class="text-warning" />
      </van-cell-group>
    </div>

    <div class="audit-items">
      <van-list>
        <van-cell
          v-for="item in auditItems"
          :key="item.id"
          :title="item.title"
          :label="item.description"
          :value="item.status"
          :value-class="getStatusClass(item.status)"
        />
      </van-list>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const auditItems = ref([
  { id: 1, title: 'KYC审查', description: '客户身份验证检查', status: '通过' },
  { id: 2, title: '反洗钱检查', description: '交易反洗钱合规性检查', status: '通过' },
  { id: 3, title: '风险评估', description: '投资者风险承受能力评估', status: '待审核' },
  { id: 4, title: '信息披露', description: '基金信息披露合规检查', status: '待完善' }
])

const getStatusClass = (status) => {
  const classes = {
    '通过': 'text-success',
    '待审核': 'text-warning',
    '待完善': 'text-error'
  }
  return classes[status] || ''
}
</script>

<style scoped>
.compliance-audit-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.compliance-status {
  margin: 16px;
}

.audit-items {
  padding: 0 16px;
}

.text-success { color: #52c41a; }
.text-warning { color: #faad14; }
.text-error { color: #f5222d; }
</style>