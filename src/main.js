import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'

// Vant UI 组件库
import Vant from 'vant'
import 'vant/lib/index.css'

// WindiCSS
import 'virtual:windi.css'

// 全局样式
import './styles/index.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Vant)

app.mount('#app')