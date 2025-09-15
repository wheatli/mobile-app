<template>
  <div class="product-detail-page">
    <van-nav-bar 
      :title="product?.name || '产品详情'" 
      left-text="返回"
      left-arrow
      @click-left="$router.back()"
    />

    <div v-if="product" class="detail-container">
      <!-- 产品概览 -->
      <div class="overview-section">
        <van-cell-group>
          <van-cell>
            <template #title>
              <div class="product-title">
                <h2>{{ product.name }}</h2>
                <van-tag :type="getStatusType(product.status)">
                  {{ getStatusText(product.status) }}
                </van-tag>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
        
        <div class="metrics-grid">
          <div class="metric-item">
            <div class="metric-value" :class="product.return >= 0 ? 'positive' : 'negative'">
              {{ product.return >= 0 ? '+' : '' }}{{ product.return }}%
            </div>
            <div class="metric-label">年化收益</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">{{ product.managementFee }}%</div>
            <div class="metric-label">管理费率</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">{{ formatNumber(product.minInvestment) }}</div>
            <div class="metric-label">最小投资额</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">{{ product.commission }}%</div>
            <div class="metric-label">佣金比例</div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <van-button 
          type="primary" 
          size="large"
          :disabled="product.status !== 'available'"
          @click="handleSubscribe"
        >
          推荐申购
        </van-button>
        <van-button 
          size="large"
          @click="handleShare"
        >
          分享产品
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'

const route = useRoute()
const router = useRouter()
const product = ref(null)

const formatNumber = (num) => {
  return new Intl.NumberFormat('zh-CN').format(num)
}

const getStatusType = (status) => {
  const types = {
    available: 'primary',
    paused: 'warning',
    closed: 'default'
  }
  return types[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    available: '可申购',
    paused: '暂停申购',
    closed: '已结束'
  }
  return texts[status] || status
}

const handleSubscribe = () => {
  router.push(`/distributor/subscribe/${product.value.id}`)
}

const handleShare = () => {
  showToast(`分享产品: ${product.value.name}`)
}

onMounted(() => {
  const productId = parseInt(route.params.id)
  // 模拟产品数据
  product.value = {
    id: productId,
    name: '科技创新成长基金',
    status: 'available',
    return: 12.5,
    managementFee: 1.5,
    minInvestment: 1000,
    commission: 2.5
  }
})
</script>

<style scoped>
.product-detail-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.overview-section {
  background: white;
  margin-bottom: 12px;
}

.product-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-title h2 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: #f0f0f0;
  margin: 16px 0 0 0;
}

.metric-item {
  background: white;
  padding: 16px 8px;
  text-align: center;
}

.metric-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.metric-value.positive {
  color: #52c41a;
}

.metric-value.negative {
  color: #f5222d;
}

.metric-label {
  font-size: 12px;
  color: #666;
}

.action-buttons {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: white;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 12px;
}

.action-buttons .van-button {
  flex: 1;
}
</style>