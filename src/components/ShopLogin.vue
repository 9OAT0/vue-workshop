<template>
  <v-card max-width="400">
    <v-card-title>Login</v-card-title>
    <v-card-text>
      <!-- v-model: ค่าที่พิมพ์จะไปอยู่ใน email และ password ของ data ทันที -->
      <v-text-field v-model="email" label="Email" type="email"></v-text-field>
      <v-text-field v-model="password" label="Password" type="password"></v-text-field>
    </v-card-text>
    <v-card-actions>
      <v-btn color="primary" @click="login()">login</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { EventBus } from '@/EventBus'
import axios from 'axios'

export default {
  
  data() {
    return {
      email: '',
      password: ''
    }
  },
  methods: {
    async login() {
      try {
        // ส่ง email กับ password ไปให้ API ตรวจ ถ้าถูกจะได้ token กลับมา
        const { data } = await axios.post('http://localhost:3000/api/v1/login', {
          email: this.email,
          password: this.password
        })

        // เก็บ token ลง Cookie ให้หมดอายุใน 1 ชั่วโมง เท่ากับอายุ token ของ API
        this.$cookies.set('token', data.data.token, '1h')

        // บอกหน้าที่เปิดอยู่ (เช่น Shop.vue) ว่า login สำเร็จแล้ว
        EventBus.$emit('loginSuccess')
      } catch (error) {
        // แสดงข้อความจาก API ถ้าต่อ API ไม่ติด (ไม่มี response) ให้ใช้ข้อความของ error แทน
        alert(error.response?.data?.message || error.message)
      }
    }
  }
}
</script>
