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

      <v-spacer></v-spacer>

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
export default {
  data() {
    return {
      User: '',
      User1: ''
    }
  },
  // created ทำงานครั้งเดียวตอนสร้าง component -> อ่านค่าจาก Local Storage และ Cookie มาแสดง
  created() {
    this.User = localStorage.getItem('User')
    this.User1 = this.$cookies.get('User')
  }
}
</script>
