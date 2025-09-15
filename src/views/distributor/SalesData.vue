<template>
  <div class="sales-data-page">
    <van-nav-bar title="销售数据" />
    
    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">2580.5</div>
          <div class="stat-label">总销售额(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">186</div>
          <div class="stat-label">客户数量</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">25.8</div>
          <div class="stat-label">本月佣金(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">15.6%</div>
          <div class="stat-label">转化率</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.sales-data-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.stats-section {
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
  color: #52c41a;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}
</style>