import Vue from 'vue'
import 'normalize.css/normalize.css' // A modern alternative to CSS resets
import '@/styles/index.scss' // global css
import App from './App'
const Vconsole = require('vconsole')
const vConsole = new Vconsole()
Vue.use(vConsole)
import store from './store'
import router from './router'
import '@/icons' // icon
import '@/permission' // permission control

import Vant from 'vant'
import 'vant/lib/index.css'
Vue.use(Vant)

import { Cascader } from 'vant'
Vue.use(Cascader)
import MyLoading from '@/components/Loading'
// Vue.component(MyLoading.name, MyLoading)
Vue.use(MyLoading)

// 点击复制
import VueClipboard from 'vue-clipboard2'
Vue.use(VueClipboard)
Vue.config.productionTip = false

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
