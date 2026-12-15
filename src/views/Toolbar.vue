<template>
  <div>
    <!-- เมนูด้านข้าง สำหรับจอเล็ก (temporary = เปิดทับหน้า กดข้างนอกแล้วปิดเอง) -->
    <v-navigation-drawer v-model="drawer" app temporary>
      <v-list nav>
        <v-list-item v-for="menu in menus" :key="menu.to" :to="menu.to" exact>
          <v-list-item-icon>
            <v-icon>{{ menu.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-title>{{ menu.title }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar app color="primary" dark>
      <!-- ปุ่ม ☰ เปิดเมนูด้านข้าง: d-md-none = ซ่อนบนจอกลางขึ้นไป -->
      <v-app-bar-nav-icon class="d-md-none" @click="drawer = true"></v-app-bar-nav-icon>

      <v-img
        alt="Vuetify Logo"
        class="shrink mr-2"
        contain
        src="https://cdn.vuetifyjs.com/images/logos/vuetify-logo-dark.png"
        width="40"
      />

      <!-- ปุ่มเมนูแถวบน: d-none d-md-flex = ซ่อนบนจอเล็ก โชว์บนจอกลางขึ้นไป -->
      <div class="d-none d-md-flex">
        <v-btn v-for="menu in menus" :key="menu.to" text :to="menu.to" exact>{{ menu.title }}</v-btn>
      </div>

      <v-spacer></v-spacer>

      <!-- ตะกร้า: ตัวเลขคือจำนวนชิ้นทั้งหมด (นับจาก Local Storage) -->
      <v-btn icon to="/cart" class="mr-4" aria-label="ตะกร้าสินค้า">
        <v-badge :content="cartCount" :value="cartCount > 0" color="error" overlap>
          <v-icon>mdi-cart</v-icon>
        </v-badge>
      </v-btn>

      <!-- ชื่อที่เก็บไว้ใน Local Storage (ตั้งค่าได้ที่หน้า Login) -->
      <span v-if="User" class="mr-4">User: {{ User }}</span>
      <!-- ชื่อที่เก็บไว้ใน Cookie (หมดอายุเองใน 60 วินาที) -->
      <span v-if="User1">Cookie: {{ User1 }}</span>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </div>
</template>

<script>
import { EventBus } from '@/EventBus'

export default {
  data() {
    return {
      User: '',
      User1: '',
      cartCount: 0,
      drawer: false, // true = เปิดเมนูด้านข้าง
      // ใช้รายการเดียวกันทั้งเมนูแถวบนและเมนูด้านข้าง เพิ่มหน้าใหม่แก้ที่นี่ที่เดียว
      menus: [
        { title: 'Home', to: '/', icon: 'mdi-home' },
        { title: 'Login', to: '/login', icon: 'mdi-login' },
        { title: 'API', to: '/apicon', icon: 'mdi-api' },
        { title: 'About', to: '/about', icon: 'mdi-account' },
        { title: 'Grade', to: '/grade', icon: 'mdi-school' },
        { title: 'Shop', to: '/shop', icon: 'mdi-store' },
        { title: 'Manage', to: '/manage', icon: 'mdi-cog' },
        { title: 'Approve', to: '/approve', icon: 'mdi-account-check' }
      ]
    }
  },
  // created ทำงานครั้งเดียวตอนสร้าง component -> อ่านค่าจาก Local Storage และ Cookie มาแสดง
  created() {
    this.User = localStorage.getItem('User')
    this.User1 = this.$cookies.get('User')
    this.getCartCount()
  },
  mounted() {
    // หน้า Shop กับ Cart จะส่ง event นี้มาตอนตะกร้าเปลี่ยน
    EventBus.$on('cartChange', this.getCartCount)
  },
  beforeDestroy() {
    EventBus.$off('cartChange', this.getCartCount)
  },
  methods: {
    getCartCount() {
      // อ่านตะกร้าแล้วรวมจำนวนชิ้นของทุกสินค้า
      const cart = JSON.parse(localStorage.getItem('cart')) || []
      let count = 0
      for (const item of cart) {
        count = count + item.quantity
      }
      this.cartCount = count
    }
  }
}
</script>
