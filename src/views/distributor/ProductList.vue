<template>
  <div class="product-list-page">
    <van-nav-bar title="产品中心" />
    
    <!-- 搜索栏 -->
    <div class="search-section">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索基金产品"
        @search="handleSearch"
      />
    </div>

    <!-- 筛选选项 -->
    <div class="filter-section">
      <van-dropdown-menu>
        <van-dropdown-item 
          v-model="filterType" 
          :options="typeOptions"
          @change="handleFilter"
        />
        <van-dropdown-item 
          v-model="filterRisk" 
          :options="riskOptions"
          @change="handleFilter"
        />
        <van-dropdown-item 
          v-model="sortBy" 
          :options="sortOptions"
          @change="handleSort"
        />
      </van-dropdown-menu>
    </div>

    <!-- 产品列表 -->
    <div class="product-list">
      <van-pull-refresh 
        v-model="refreshing" 
        @refresh="onRefresh"
      >
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <div 
            v-for="product in displayProducts"
            :key="product.id"
            class="product-card"
            @click="goToProductDetail(product.id)"
          >
            <div class="product-header">
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <div class="product-tags">
                  <van-tag 
                    :type="getStatusType(product.status)"
                    size="small"
                  >
                    {{ getStatusText(product.status) }}
                  </van-tag>
                  <van-tag 
                    type="default"
                    size="small"
                  >
                    {{ getRiskText(product.riskLevel) }}
                  </van-tag>
                </div>
              </div>
              <div class="product-return">
                <span 
                  :class="[
                    'return-value', 
                    product.return >= 0 ? 'positive' : 'negative'
                  ]"
                >
                  {{ product.return >= 0 ? '+' : '' }}{{ product.return }}%
                </span>
                <span class="return-label">年化收益</span>
              </div>
            </div>

            <div class="product-details">
              <div class="detail-row">
                <div class="detail-item">
                  <span class="label">最小投资额</span>
                  <span class="value">{{ formatNumber(product.minInvestment) }} {{ product.currency }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">管理费率</span>
                  <span class="value">{{ product.managementFee }}%</span>
                </div>
              </div>
              <div class="detail-row">
                <div class="detail-item">
                  <span class="label">锁定期</span>
                  <span class="value">{{ product.lockPeriod }}天</span>
                </div>
                <div class="detail-item">
                  <span class="label">佣金比例</span>
                  <span class="value text-success">{{ product.commission }}%</span>
                </div>
              </div>
            </div>

            <div class="product-description">
              <p>{{ product.description }}</p>
            </div>

            <div class="product-actions">
              <van-button 
                size="small" 
                @click.stop="handleViewDetail(product.id)"
              >
                详情
              </van-button>
              <van-button 
                size="small" 
                type="primary"
                :disabled="product.status !== 'available'"
                @click.stop="handleSubscribe(product.id)"
              >
                推荐申购
              </van-button>
              <van-button 
                size="small" 
                @click.stop="handleShare(product)"
              >
                分享
              </van-button>
            </div>
          </div>
        </van-list>
      </van-pull-refresh>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showToast } from 'vant'

const router = useRouter()

// 响应式数据
const searchKeyword = ref('')
const refreshing = ref(false)
const loading = ref(false)
const finished = ref(false)

// 筛选条件
const filterType = ref('all')
const filterRisk = ref('all')
const sortBy = ref('return')

// 筛选选项
const typeOptions = [
  { text: '全部类型', value: 'all' },
  { text: '股票型', value: 'equity' },
  { text: '债券型', value: 'bond' },
  { text: '混合型', value: 'hybrid' },
  { text: '货币型', value: 'money-market' }
]

const riskOptions = [
  { text: '全部风险', value: 'all' },
  { text: 'R1 - 保守型', value: 'R1' },
  { text: 'R2 - 稳健型', value: 'R2' },
  { text: 'R3 - 平衡型', value: 'R3' },
  { text: 'R4 - 进取型', value: 'R4' },
  { text: 'R5 - 激进型', value: 'R5' }
]

const sortOptions = [
  { text: '收益率', value: 'return' },
  { text: '佣金比例', value: 'commission' },
  { text: '最小投资额', value: 'minInvestment' },
  { text: '创建时间', value: 'createTime' }
]

// 模拟产品数据
const allProducts = ref([
  {
    id: 1,
    name: '科技创新成长基金',
    type: 'equity',
    status: 'available',
    riskLevel: 'R4',
    return: 12.5,
    minInvestment: 1000,
    currency: 'USDC',
    managementFee: 1.5,
    lockPeriod: 90,
    commission: 2.5,
    description: '专注投资科技创新领域的优质企业，涵盖人工智能、新能源、生物医药等前沿技术行业。',
    createTime: '2024-01-15'
  },
  {
    id: 2,
    name: '绿色能源投资基金',
    type: 'equity',
    status: 'available',
    riskLevel: 'R3',
    return: 9.8,
    minInvestment: 5000,
    currency: 'USDC',
    managementFee: 1.2,
    lockPeriod: 180,
    commission: 2.0,
    description: '聚焦清洁能源和环保产业投资，包括太阳能、风能、储能技术等绿色科技企业。',
    createTime: '2024-02-20'
  },
  {
    id: 3,
    name: '新兴市场债券基金',
    type: 'bond',
    status: 'available',
    riskLevel: 'R2',
    return: 6.2,
    minInvestment: 2000,
    currency: 'USDC',
    managementFee: 0.8,
    lockPeriod: 30,
    commission: 1.5,
    description: '投资新兴市场高质量债券，为投资者提供稳健的固定收益投资选择。',
    createTime: '2024-03-10'
  },
  {
    id: 4,
    name: '稳健收益配置基金',
    type: 'hybrid',
    status: 'paused',
    riskLevel: 'R2',
    return: -2.1,
    minInvestment: 1000,
    currency: 'USDC',
    managementFee: 1.0,
    lockPeriod: 60,
    commission: 1.8,
    description: '采用多元化资产配置策略，平衡风险与收益，适合稳健型投资者。',
    createTime: '2024-04-05'
  },
  {
    id: 5,
    name: '短期理财基金',
    type: 'money-market',
    status: 'available',
    riskLevel: 'R1',
    return: 3.5,
    minInvestment: 100,
    currency: 'USDC',
    managementFee: 0.5,
    lockPeriod: 7,
    commission: 1.0,
    description: '投资短期货币市场工具，流动性好，风险低，适合短期资金理财。',
    createTime: '2024-05-12'
  },
  {
    id: 6,
    name: '全球配置股票基金',
    type: 'equity',
    status: 'available',
    riskLevel: 'R4',
    return: 15.3,
    minInvestment: 10000,
    currency: 'USDC',
    managementFee: 1.8,
    lockPeriod: 365,
    commission: 3.0,
    description: '全球股票市场配置，分散投资风险，把握全球经济增长机遇。',
    createTime: '2024-06-18'
  }
])

// 计算过滤后的产品列表
const displayProducts = computed(() => {
  let filtered = allProducts.value

  // 搜索过滤
  if (searchKeyword.value) {
    filtered = filtered.filter(product => 
      product.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  // 类型过滤
  if (filterType.value !== 'all') {
    filtered = filtered.filter(product => product.type === filterType.value)
  }

  // 风险过滤
  if (filterRisk.value !== 'all') {
    filtered = filtered.filter(product => product.riskLevel === filterRisk.value)
  }

  // 排序
  filtered.sort((a, b) => {
    const key = sortBy.value
    if (key === 'createTime') {
      return new Date(b.createTime) - new Date(a.createTime)
    }
    return b[key] - a[key]
  })

  return filtered
})

// 工具函数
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

const getRiskText = (riskLevel) => {
  return riskLevel
}

// 事件处理
const handleSearch = () => {
  // 搜索逻辑已在computed中处理
}

const handleFilter = () => {
  // 筛选逻辑已在computed中处理
}

const handleSort = () => {
  // 排序逻辑已在computed中处理
}

const onRefresh = () => {
  setTimeout(() => {
    refreshing.value = false
    showSuccessToast('刷新成功')
  }, 1000)
}

const onLoad = () => {
  setTimeout(() => {
    loading.value = false
    finished.value = true
  }, 1000)
}

const goToProductDetail = (productId) => {
  router.push(`/distributor/products/${productId}`)
}

const handleViewDetail = (productId) => {
  router.push(`/distributor/products/${productId}`)
}

const handleSubscribe = (productId) => {
  router.push(`/distributor/subscribe/${productId}`)
}

const handleShare = (product) => {
  showToast(`分享产品: ${product.name}`)
}

onMounted(() => {
  loading.value = false
  finished.value = true
})
</script>

<style scoped>
.product-list-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.search-section {
  padding: 12px 16px;
  background: white;
}

.filter-section {
  background: white;
  border-bottom: 1px solid #f0f0f0;
}

.product-list {
  padding: 16px;
}

.product-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.product-info {
  flex: 1;
}

.product-name {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.product-tags {
  display: flex;
  gap: 8px;
}

.product-return {
  text-align: right;
}

.return-value {
  display: block;
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
}

.return-value.positive {
  color: #52c41a;
}

.return-value.negative {
  color: #f5222d;
}

.return-label {
  font-size: 12px;
  color: #666;
}

.product-details {
  margin-bottom: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-item {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-item:first-child {
  margin-right: 16px;
}

.detail-item .label {
  font-size: 14px;
  color: #666;
}

.detail-item .value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.text-success {
  color: #52c41a !important;
}

.product-description {
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.product-description p {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.product-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}
</style>