<template>
  <v-card max-width="400">
    <v-card-title>Login</v-card-title>
    <v-card-text>
      <v-text-field v-model="email" label="E-mail" prepend-icon="mdi-email" id="email"></v-text-field>
      <v-text-field v-model="password" label="Password" prepend-icon="mdi-lock" id="password" type="password"></v-text-field>
    </v-card-text>
    <v-card-actions>
      <v-btn color="primary" @click="login()">login</v-btn>
    </v-card-actions>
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
        const { data } = await this.axios.post('http://localhost:3000/api/v1/login', {
          email: this.email,
          password: this.password
        })
        // เก็บ token ไว้ใน Local Storage แล้วบอกหน้าที่เปิดอยู่ว่า login แล้ว
        localStorage.setItem('token', data.data.token)
        EventBus.$emit('loginSuccess')
      } catch (error) {
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
      }
    }
  }
}
</script>
