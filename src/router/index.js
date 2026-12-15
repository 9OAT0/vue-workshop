import Vue from 'vue'
import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'

Vue.use(VueRouter)

const routes = [
  {
    // Toolbar เป็นกรอบนอก (แถบด้านบน) ทุกหน้าใน children จะแสดงข้างในมัน
    path: '/',
    component: () => import('../views/Toolbar.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: HomeView
      },
      {
        path: 'login',
        name: 'login',
        component: () => import('../views/Login.vue')
      },
      {
        path: 'apicon',
        name: 'apicon',
        component: () => import('../views/ApiCon.vue')
      },
      // Workshop Front-end: ร้านค้า
      {
        path: 'shop',
        name: 'shop',
        component: () => import('../views/Shop.vue')
      },
      {
        path: 'cart',
        name: 'cart',
        component: () => import('../views/Cart.vue')
      },
      {
        path: 'manage',
        name: 'manage',
        component: () => import('../views/Manage.vue')
      },
      {
        path: 'approve',
        name: 'approve',
        component: () => import('../views/Approve.vue')
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('../views/AboutView.vue')
      },
      {
        path: 'grade',
        name: 'grade',
        component: () => import('../views/Grade.vue')
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

export default router
