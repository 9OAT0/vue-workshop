import Vue from 'vue'
import App from './App.vue'
import './registerServiceWorker'
import router from './router'
import store from './store'
import vuetify from './plugins/vuetify'

// axios: ใช้ยิง API (เรียกผ่าน this.axios ในทุก component)
import axios from 'axios'
import VueAxios from 'vue-axios'
Vue.use(VueAxios, axios)

// vue-cookies: เก็บข้อมูลบน browser แบบกำหนดเวลาหมดอายุได้ (เรียกผ่าน this.$cookies)
import VueCookies from 'vue-cookies'
Vue.use(VueCookies)

Vue.config.productionTip = false

new Vue({
  router,
  store,
  vuetify,
  render: h => h(App)
}).$mount('#app')
