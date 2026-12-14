<template>
  <!-- mx-auto = จัดการ์ดไว้กลางจอ -->
  <v-card max-width="400" class="mx-auto mt-8">
    <v-card-title class="justify-center">เข้าสู่ระบบ</v-card-title>
    <v-card-text>
      <!-- v-model: ค่าที่พิมพ์จะไปอยู่ใน email และ password ของ data ทันที -->
      <v-text-field v-model="email" label="Email" type="email" prepend-inner-icon="mdi-email" outlined></v-text-field>
      <!-- @keyup.enter: กด Enter ในช่องรหัสผ่านแล้ว login ได้เลย -->
      <v-text-field v-model="password" label="Password" type="password" prepend-inner-icon="mdi-lock" outlined
        @keyup.enter="login()"></v-text-field>
      <v-btn color="primary" block large @click="login()">เข้าสู่ระบบ</v-btn>
    </v-card-text>
  </v-card>
</template>

<script>
import { EventBus } from '@/EventBus'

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
        const { data } = await this.axios.post('http://localhost:3000/api/v1/login', {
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
