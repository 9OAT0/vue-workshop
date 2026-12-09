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

      <v-spacer></v-spacer>

      <!-- ชื่อที่เก็บไว้ใน Local Storage (ตั้งค่าได้ที่หน้า Login) -->
      <span v-if="User">User: {{ User }}</span>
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
      User: ''
    }
  },
  // created ทำงานครั้งเดียวตอนสร้าง component -> อ่านค่าจาก Local Storage มาแสดง
  created() {
    this.User = localStorage.getItem('User')
  }
}
</script>
