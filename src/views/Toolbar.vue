<template>
  <div>
    <v-app-bar app color="primary" dark>
      <v-img
        alt="Vuetify Logo"
        class="shrink mr-2"
        contain
        src="https://cdn.vuetifyjs.com/images/logos/vuetify-logo-dark.png"
        width="40"
      />

      <v-btn text to="/">Home</v-btn>
      <v-btn text to="/login">Login</v-btn>
      <v-btn text to="/apicon">API</v-btn>
      <v-btn text to="/about">About</v-btn>
      <v-btn text to="/grade">Grade</v-btn>
      <v-btn text to="/shop">Shop</v-btn>
      <v-btn text to="/manage">Manage</v-btn>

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
      cartCount: 0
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
