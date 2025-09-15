<template>
  <div class="subscribe-page">
    <van-nav-bar 
      title="基金申购" 
      left-text="返回"
      left-arrow
      @click-left="$router.back()"
    />

    <div v-if="product" class="subscribe-container">
      <!-- 产品信息 -->
      <div class="product-section">
        <van-cell-group>
          <van-cell>
            <template #title>
              <div class="product-title">
                <h3>{{ product.name }}</h3>
                <van-tag :type="getStatusType(product.status)">
                  {{ getStatusText(product.status) }}
                </van-tag>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
        
        <div class="product-metrics">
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
            <div class="metric-value">{{ product.lockPeriod }}天</div>
            <div class="metric-label">锁定期</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">{{ product.riskLevel }}</div>
            <div class="metric-label">风险等级</div>
          </div>
        </div>
      </div>

      <!-- 申购表单 -->
      <div class="form-section">
        <h3 class="section-title">申购信息</h3>
        <van-form @submit="handleSubmit" ref="formRef">
          <van-cell-group inset>
            <!-- 客户选择 -->
            <van-field
              v-model="form.customerName"
              name="customer"
              label="客户"
              placeholder="请选择客户"
              readonly
              is-link
              @click="showCustomerPicker = true"
              :rules="[{ required: true, message: '请选择客户' }]"
            />
            
            <!-- 申购金额 -->
            <van-field
              v-model="form.amount"
              name="amount"
              label="申购金额"
              type="number"
              placeholder="请输入申购金额"
              :rules="[
                { required: true, message: '请输入申购金额' },
                { validator: validateAmount, message: '申购金额不符合要求' }
              ]"
            >
              <template #button>
                <span class="currency-unit">{{ product.currency }}</span>
              </template>
            </van-field>

            <!-- 预计份额 -->
            <van-field
              :value="estimatedShares"
              label="预计份额"
              readonly
            >
              <template #button>
                <span class="currency-unit">份</span>
              </template>
            </van-field>

            <!-- 手续费 -->
            <van-field
              :value="subscriptionFee"
              label="申购费"
              readonly
            >
              <template #button>
                <span class="currency-unit">{{ product.currency }}</span>
              </template>
            </van-field>

            <!-- 实际扣款 -->
            <van-field
              :value="totalAmount"
              label="实际扣款"
              readonly
            >
              <template #button>
                <span class="currency-unit">{{ product.currency }}</span>
              </template>
            </van-field>
          </van-cell-group>

          <!-- 风险提示 -->
          <div class="risk-notice">
            <h4>风险提示</h4>
            <ul>
              <li>基金投资有风险，投资需谨慎</li>
              <li>基金的过往业绩不预示其未来表现</li>
              <li>请充分了解产品特性和风险收益特征</li>
              <li>锁定期内无法赎回，请合理安排资金</li>
            </ul>
            
            <van-checkbox v-model="form.acceptRisk">
              我已充分了解并接受投资风险
            </van-checkbox>
          </div>

          <!-- 申购协议 -->
          <div class="agreement-section">
            <van-checkbox v-model="form.acceptAgreement">
              我已阅读并同意
              <span class="link-text" @click="viewAgreement">《基金申购协议》</span>
            </van-checkbox>
          </div>

          <!-- 提交按钮 -->
          <div class="submit-section">
            <van-button 
              type="primary" 
              size="large" 
              native-type="submit"
              :loading="loading"
              :disabled="!canSubmit"
              block
            >
              确认申购
            </van-button>
          </div>
        </van-form>
      </div>
    </div>

    <!-- 客户选择器 -->
    <van-popup v-model:show="showCustomerPicker" position="bottom">
      <van-picker
        :columns="customerColumns"
        @confirm="onCustomerConfirm"
        @cancel="showCustomerPicker = false"
      />
    </van-popup>

    <!-- 确认弹窗 -->
    <van-dialog
      v-model:show="showConfirmDialog"
      title="确认申购"
      :message="confirmMessage"
      show-cancel-button
      @confirm="confirmSubscription"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showSuccessToast, showFailToast, showToast } from 'vant'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const formRef = ref()
const showCustomerPicker = ref(false)
const showConfirmDialog = ref(false)
const product = ref(null)

const form = reactive({
  customerName: '',
  customerId: '',
  amount: '',
  acceptRisk: false,
  acceptAgreement: false
})

// 模拟客户数据
const customers = ref([
  { text: '张先生 (138****5678)', value: '1', id: 'CUST001' },
  { text: '李女士 (139****1234)', value: '2', id: 'CUST002' },
  { text: '王先生 (136****9876)', value: '3', id: 'CUST003' },
  { text: '赵女士 (137****5432)', value: '4', id: 'CUST004' }
])

const customerColumns = computed(() => customers.value)

// 计算属性
const estimatedShares = computed(() => {
  if (!form.amount || !product.value) return '0.00'
  // 假设净值为1.00
  const nav = 1.00
  const shares = parseFloat(form.amount) / nav
  return shares.toFixed(2)
})

const subscriptionFee = computed(() => {
  if (!form.amount) return '0.00'
  // 申购费率通常为0.1%
  const feeRate = 0.001
  const fee = parseFloat(form.amount) * feeRate
  return fee.toFixed(2)
})

const totalAmount = computed(() => {
  if (!form.amount) return '0.00'
  const amount = parseFloat(form.amount)
  const fee = parseFloat(subscriptionFee.value)
  return (amount + fee).toFixed(2)
})

const canSubmit = computed(() => {
  return form.customerName && 
         form.amount && 
         form.acceptRisk && 
         form.acceptAgreement &&
         validateAmount(form.amount) === true
})

const confirmMessage = computed(() => {
  return `
    客户：${form.customerName}
    申购产品：${product.value?.name}
    申购金额：${form.amount} ${product.value?.currency}
    申购费：${subscriptionFee.value} ${product.value?.currency}
    实际扣款：${totalAmount.value} ${product.value?.currency}
    
    确认提交申购申请吗？
  `
})

// 验证函数
const validateAmount = (amount) => {
  if (!amount || !product.value) return false
  
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount) || numAmount <= 0) return false
  
  if (numAmount < product.value.minInvestment) {
    return `最小申购金额为 ${product.value.minInvestment} ${product.value.currency}`
  }
  
  if (product.value.maxInvestment && numAmount > product.value.maxInvestment) {
    return `最大申购金额为 ${product.value.maxInvestment} ${product.value.currency}`
  }
  
  return true
}

// 工具函数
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

// 事件处理
const onCustomerConfirm = ({ selectedValues, selectedOptions }) => {
  form.customerName = selectedValues[0]
  form.customerId = selectedOptions[0].id
  showCustomerPicker.value = false
}

const viewAgreement = () => {
  showToast('查看申购协议')
}

const handleSubmit = async () => {
  if (!canSubmit.value) return
  
  showConfirmDialog.value = true
}

const confirmSubscription = async () => {
  loading.value = true
  showConfirmDialog.value = false
  
  try {
    // 模拟提交申购申请
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    showSuccessToast('申购申请提交成功')
    
    // 跳转到成功页面或返回
    router.push({
      path: '/distributor/subscribe-success',
      query: {
        productId: product.value.id,
        amount: form.amount,
        customer: form.customerName
      }
    })
  } catch (error) {
    showFailToast('申购申请提交失败，请重试')
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(() => {
  const productId = parseInt(route.params.id)
  
  // 模拟获取产品详情
  const mockProducts = [
    {
      id: 1,
      name: '科技创新成长基金',
      status: 'available',
      return: 12.5,
      managementFee: 1.5,
      lockPeriod: 90,
      riskLevel: 'R4',
      currency: 'USDC',
      minInvestment: 1000,
      maxInvestment: 1000000
    },
    {
      id: 2,
      name: '绿色能源投资基金',
      status: 'available',
      return: 9.8,
      managementFee: 1.2,
      lockPeriod: 180,
      riskLevel: 'R3',
      currency: 'USDC',
      minInvestment: 5000,
      maxInvestment: 500000
    }
  ]
  
  product.value = mockProducts.find(p => p.id === productId) || mockProducts[0]
})
</script>

<style scoped>
.subscribe-page {
  background: #f8f9fa;
  min-height: 100vh;
}

.subscribe-container {
  padding-bottom: 80px;
}

.product-section {
  background: white;
  margin-bottom: 12px;
}

.product-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-title h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.product-metrics {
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
  font-size: 16px;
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

.form-section {
  margin: 12px 0;
}

.section-title {
  margin: 16px 16px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.currency-unit {
  color: #666;
  font-size: 14px;
}

.risk-notice {
  margin: 24px 16px 16px 16px;
  padding: 16px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 8px;
}

.risk-notice h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #fa8c16;
}

.risk-notice ul {
  margin: 0 0 16px 0;
  padding-left: 20px;
}

.risk-notice li {
  font-size: 12px;
  color: #fa8c16;
  line-height: 1.5;
  margin-bottom: 4px;
}

.agreement-section {
  margin: 16px;
  text-align: center;
}

.link-text {
  color: #1890ff;
  text-decoration: underline;
  cursor: pointer;
}

.submit-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: white;
  border-top: 1px solid #f0f0f0;
}
</style>