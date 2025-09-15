<template>
  <div class="distributor-dashboard">
    <van-nav-bar 
      title="分销商管理" 
      right-text="设置"
      @click-right="handleSettings"
    />
    
    <!-- 欢迎信息 -->
    <div class="welcome-section">
      <van-cell-group>
        <van-cell>
          <template #title>
            <div class="welcome-title">
              <h3>欢迎回来，{{ user?.name }}</h3>
              <p>{{ user?.company }}</p>
            </div>
          </template>
          <template #value>
            <van-tag type="success">分销商</van-tag>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 业绩概览 -->
    <div class="performance-section">
      <h3 class="section-title">业绩概览</h3>
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalSales }}</div>
          <div class="stat-label">总销售额(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.totalCustomers }}</div>
          <div class="stat-label">客户数量</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.monthlyIncome }}</div>
          <div class="stat-label">本月佣金(万元)</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.conversionRate }}</div>
          <div class="stat-label">转化率</div>
        </div>
      </div>
    </div>

    <!-- 热门产品 -->
    <div class="products-section">
      <div class="section-header">
        <h3 class="section-title">热门产品</h3>
        <van-button 
          type="primary" 
          size="small"
          @click="$router.push('/distributor/products')"
        >
          查看全部
        </van-button>
      </div>
      
      <div class="product-cards">
        <div 
          v-for="product in hotProducts"
          :key="product.id"
          class="product-card"
          @click="goToProductDetail(product.id)"
        >
          <div class="product-header">
            <h4 class="product-name">{{ product.name }}</h4>
            <van-tag 
              :type="product.status === 'available' ? 'primary' : 'default'"
              size="small"
            >
              {{ product.status === 'available' ? '可申购' : '暂停' }}
            </van-tag>
          </div>
          <div class="product-details">
            <div class="detail-item">
              <span class="label">年化收益</span>
              <span 
                :class="[
                  'value', 
                  product.return >= 0 ? 'positive' : 'negative'
                ]"
              >
                {{ product.return >= 0 ? '+' : '' }}{{ product.return }}%
              </span>
            </div>
            <div class="detail-item">
              <span class="label">最小投资额</span>
              <span class="value">{{ product.minInvestment }} {{ product.currency }}</span>
            </div>
            <div class="detail-item">
              <span class="label">风险等级</span>
              <span class="value">{{ product.riskLevel }}</span>
            </div>
          </div>
          <div class="product-actions">
            <van-button 
              size="small" 
              type="primary"
              @click.stop="handleSubscribe(product.id)"
            >
              推荐申购
            </van-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 最新客户活动 -->
    <div class="activities-section">
      <h3 class="section-title">最新客户活动</h3>
      <van-cell-group>
        <van-cell
          v-for="activity in activities"
          :key="activity.id"
          :title="activity.customerName"
          :label="activity.description"
          :value="activity.time"
          is-link
          @click="viewActivityDetail(activity.id)"
        >
          <template #icon>
            <van-icon 
              :name="getActivityIcon(activity.type)" 
              :color="getActivityColor(activity.type)"
            />
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 快速操作 -->
    <div class="actions-section">
      <h3 class="section-title">快速操作</h3>
      <div class="action-grid">
        <div class="action-item" @click="handleNewCustomer">
          <van-icon name="user-plus" size="24" />
          <span>新增客户</span>
        </div>
        <div class="action-item" @click="handlePromote">
          <van-icon name="volume-o" size="24" />
          <span>产品推广</span>
        </div>
        <div class="action-item" @click="handleCommission">
          <van-icon name="gold-coin-o" size="24" />
          <span>佣金查询</span>
        </div>
        <div class="action-item" @click="handleReport">
          <van-icon name="description" size="24" />
          <span>销售报告</span>
        </div>
      </div>
    </div>

    <!-- 市场资讯 -->
    <div class="news-section">
      <h3 class="section-title">市场资讯</h3>
      <van-cell-group>
        <van-cell
          v-for="news in marketNews"
          :key="news.id"
          :title="news.title"
          :label="news.source + ' | ' + news.time"
          is-link
          @click="viewNews(news.id)"
        />
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { showToast } from 'vant'

const router = useRouter()
const authStore = useAuthStore()

const user = computed(() => authStore.user)

// 业绩统计
const stats = ref({
  totalSales: 2580.5,
  totalCustomers: 186,
  monthlyIncome: 25.8,
  conversionRate: '15.6%'
})

// 热门产品
const hotProducts = ref([
  {
    id: 1,
    name: '科技创新成长基金',
    status: 'available',
    return: 12.5,
    minInvestment: 1000,
    currency: 'USDC',
    riskLevel: 'R4'
  },
  {
    id: 2,
    name: '绿色能源投资基金',
    status: 'available',
    return: 9.8,
    minInvestment: 5000,
    currency: 'USDC',
    riskLevel: 'R3'
  },
  {
    id: 3,
    name: '新兴市场债券基金',
    status: 'available',
    return: 6.2,
    minInvestment: 2000,
    currency: 'USDC',
    riskLevel: 'R2'
  }
])

// 客户活动
const activities = ref([
  {
    id: 1,
    customerName: '张先生',
    type: 'subscribe',
    description: '申购科技创新成长基金 50,000 USDC',
    time: '2小时前'
  },
  {
    id: 2,
    customerName: '李女士',
    type: 'redeem',
    description: '赎回绿色能源投资基金 30,000 USDC',
    time: '5小时前'
  },
  {
    id: 3,
    customerName: '王先生',
    type: 'inquiry',
    description: '咨询新兴市场债券基金投资详情',
    time: '1天前'
  },
  {
    id: 4,
    customerName: '赵女士',
    type: 'register',
    description: '完成KYC认证，开户成功',
    time: '2天前'
  }
])

// 市场资讯
const marketNews = ref([
  {
    id: 1,
    title: 'RWA市场规模突破1000亿美元',
    source: '金融时报',
    time: '1小时前'
  },
  {
    id: 2,
    title: '央行数字货币政策解读',
    source: '财经新闻',
    time: '3小时前'
  },
  {
    id: 3,
    title: '绿色金融发展趋势分析',
    source: '投资周刊',
    time: '6小时前'
  }
])

// 工具函数
const getActivityIcon = (type) => {
  const icons = {
    subscribe: 'plus',
    redeem: 'minus',
    inquiry: 'question-o',
    register: 'user-plus'
  }
  return icons[type] || 'info-o'
}

const getActivityColor = (type) => {
  const colors = {
    subscribe: '#52c41a',
    redeem: '#faad14',
    inquiry: '#1890ff',
    register: '#722ed1'
  }
  return colors[type] || '#666'
}

// 事件处理
const goToProductDetail = (productId) => {
  router.push(`/distributor/products/${productId}`)
}

const handleSubscribe = (productId) => {
  router.push(`/distributor/subscribe/${productId}`)
}

const viewActivityDetail = (activityId) => {
  showToast(`查看活动 ${activityId} 详情`)
}

const viewNews = (newsId) => {
  showToast(`查看资讯 ${newsId}`)
}

const handleSettings = () => {
  showToast('设置功能开发中')
}

const handleNewCustomer = () => {
  showToast('新增客户功能开发中')
}

const handlePromote = () => {
  showToast('产品推广功能开发中')
}

const handleCommission = () => {
  showToast('佣金查询功能开发中')
}

const handleReport = () => {
  showToast('销售报告功能开发中')
}
</script>

<style scoped>
.distributor-dashboard {
  background: #f8f9fa;
  min-height: 100vh;
}

.welcome-section {
  margin: 16px;
}

.welcome-title h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
  color: #333;
}

.welcome-title p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.section-title {
  margin: 16px 16px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 16px;
}

.section-header .section-title {
  margin: 0;
}

.performance-section {
  margin: 24px 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 0 16px;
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

.products-section {
  margin: 24px 0;
}

.product-cards {
  padding: 0 16px;
}

.product-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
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
  align-items: center;
  margin-bottom: 12px;
}

.product-name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.product-details {
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.detail-item:last-child {
  margin-bottom: 0;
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

.detail-item .value.positive {
  color: #52c41a;
}

.detail-item .value.negative {
  color: #f5222d;
}

.product-actions {
  text-align: right;
}

.activities-section,
.news-section {
  margin: 24px 0;
}

.activities-section .van-cell-group,
.news-section .van-cell-group {
  margin: 0 16px;
}

.actions-section {
  margin: 24px 0;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin: 0 16px;
}

.action-item {
  background: white;
  padding: 16px 8px;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.action-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.action-item .van-icon {
  display: block;
  margin: 0 auto 8px;
  color: #52c41a;
}

.action-item span {
  display: block;
  font-size: 12px;
  color: #333;
}
</style>