<template>
  <div class="fund-list-page">
    <van-nav-bar title="基金管理" />
    
    <!-- 搜索栏 -->
    <div class="search-section">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索基金名称"
        @search="handleSearch"
      />
    </div>

    <!-- 筛选选项 -->
    <div class="filter-section">
      <van-dropdown-menu>
        <van-dropdown-item 
          v-model="filterStatus" 
          :options="statusOptions"
          @change="handleFilter"
        />
        <van-dropdown-item 
          v-model="filterType" 
          :options="typeOptions"
          @change="handleFilter"
        />
        <van-dropdown-item 
          v-model="sortBy" 
          :options="sortOptions"
          @change="handleSort"
        />
      </van-dropdown-menu>
    </div>

    <!-- 基金列表 -->
    <div class="fund-list">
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
            v-for="fund in displayFunds"
            :key="fund.id"
            class="fund-card"
            @click="goToFundDetail(fund.id)"
          >
            <div class="fund-header">
              <div class="fund-info">
                <h3 class="fund-name">{{ fund.name }}</h3>
                <van-tag 
                  :type="getStatusType(fund.status)"
                  size="small"
                >
                  {{ getStatusText(fund.status) }}
                </van-tag>
              </div>
              <div class="fund-return">
                <span 
                  :class="[
                    'return-value', 
                    fund.return >= 0 ? 'positive' : 'negative'
                  ]"
                >
                  {{ fund.return >= 0 ? '+' : '' }}{{ fund.return }}%
                </span>
                <span class="return-label">年化收益</span>
              </div>
            </div>

            <div class="fund-details">
              <div class="detail-item">
                <span class="label">资产规模</span>
                <span class="value">{{ formatNumber(fund.assets) }}万</span>
              </div>
              <div class="detail-item">
                <span class="label">投资者</span>
                <span class="value">{{ fund.investors }}人</span>
              </div>
              <div class="detail-item">
                <span class="label">净值</span>
                <span class="value">{{ fund.nav }}</span>
              </div>
              <div class="detail-item">
                <span class="label">创建时间</span>
                <span class="value">{{ fund.createTime }}</span>
              </div>
            </div>

            <div class="fund-actions">
              <van-button 
                size="small" 
                type="primary"
                @click.stop="handleEdit(fund.id)"
              >
                编辑
              </van-button>
              <van-button 
                size="small" 
                :type="fund.status === 'active' ? 'warning' : 'primary'"
                @click.stop="handleToggleStatus(fund)"
              >
                {{ fund.status === 'active' ? '暂停' : '启动' }}
              </van-button>
              <van-button 
                size="small" 
                @click.stop="handleViewReport(fund.id)"
              >
                报告
              </van-button>
            </div>
          </div>
        </van-list>
      </van-pull-refresh>
    </div>

    <!-- 悬浮操作按钮 -->
    <van-floating-bubble
      v-model:offset="floatingOffset"
      icon="plus"
      @click="$router.push('/fund-manager/create-fund')"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showConfirmDialog } from 'vant'

const router = useRouter()

// 响应式数据
const searchKeyword = ref('')
const refreshing = ref(false)
const loading = ref(false)
const finished = ref(false)
const floatingOffset = reactive({ x: 0, y: 0 })

// 筛选条件
const filterStatus = ref('all')
const filterType = ref('all')
const sortBy = ref('createTime')

// 筛选选项
const statusOptions = [
  { text: '全部状态', value: 'all' },
  { text: '运行中', value: 'active' },
  { text: '已暂停', value: 'paused' },
  { text: '已结束', value: 'ended' }
]

const typeOptions = [
  { text: '全部类型', value: 'all' },
  { text: '股票型', value: 'equity' },
  { text: '债券型', value: 'bond' },
  { text: '混合型', value: 'hybrid' },
  { text: '货币型', value: 'money-market' }
]

const sortOptions = [
  { text: '创建时间', value: 'createTime' },
  { text: '资产规模', value: 'assets' },
  { text: '收益率', value: 'return' },
  { text: '投资者数量', value: 'investors' }
]

// 模拟基金数据
const allFunds = ref([
  {
    id: 1,
    name: '科技创新成长基金',
    type: 'equity',
    status: 'active',
    assets: 5680.5,
    investors: 128,
    return: 12.5,
    nav: 1.125,
    createTime: '2024-01-15'
  },
  {
    id: 2,
    name: '绿色能源投资基金',
    type: 'equity',
    status: 'active',
    assets: 4320.8,
    investors: 89,
    return: 9.8,
    nav: 1.098,
    createTime: '2024-02-20'
  },
  {
    id: 3,
    name: '新兴市场债券基金',
    type: 'bond',
    status: 'active',
    assets: 3680.2,
    investors: 76,
    return: 6.2,
    nav: 1.062,
    createTime: '2024-03-10'
  },
  {
    id: 4,
    name: '稳健收益配置基金',
    type: 'hybrid',
    status: 'paused',
    assets: 2000.0,
    investors: 49,
    return: -2.1,
    nav: 0.979,
    createTime: '2024-04-05'
  },
  {
    id: 5,
    name: '短期理财基金',
    type: 'money-market',
    status: 'active',
    assets: 1500.3,
    investors: 32,
    return: 3.5,
    nav: 1.035,
    createTime: '2024-05-12'
  }
])

// 计算过滤后的基金列表
const displayFunds = computed(() => {
  let filtered = allFunds.value

  // 搜索过滤
  if (searchKeyword.value) {
    filtered = filtered.filter(fund => 
      fund.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  // 状态过滤
  if (filterStatus.value !== 'all') {
    filtered = filtered.filter(fund => fund.status === filterStatus.value)
  }

  // 类型过滤
  if (filterType.value !== 'all') {
    filtered = filtered.filter(fund => fund.type === filterType.value)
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
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  }).format(num)
}

const getStatusType = (status) => {
  const types = {
    active: 'primary',
    paused: 'warning',
    ended: 'default'
  }
  return types[status] || 'default'
}

const getStatusText = (status) => {
  const texts = {
    active: '运行中',
    paused: '已暂停',
    ended: '已结束'
  }
  return texts[status] || status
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

const goToFundDetail = (fundId) => {
  router.push(`/fund-manager/funds/${fundId}`)
}

const handleEdit = (fundId) => {
  router.push(`/fund-manager/funds/${fundId}/edit`)
}

const handleToggleStatus = async (fund) => {
  try {
    const action = fund.status === 'active' ? '暂停' : '启动'
    await showConfirmDialog({
      title: `确认${action}`,
      message: `确定要${action}基金"${fund.name}"吗？`
    })
    
    // 模拟API调用
    fund.status = fund.status === 'active' ? 'paused' : 'active'
    showSuccessToast(`${action}成功`)
  } catch {
    // 用户取消
  }
}

const handleViewReport = (fundId) => {
  showSuccessToast('报告查看功能开发中')
}

onMounted(() => {
  loading.value = false
  finished.value = true
})
</script>

<style scoped>
.fund-list-page {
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

.fund-list {
  padding: 16px;
}

.fund-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s;
}

.fund-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.fund-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.fund-info {
  flex: 1;
}

.fund-name {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.fund-return {
  text-align: right;
}

.return-value {
  display: block;
  font-size: 18px;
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

.fund-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.fund-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}
</style>