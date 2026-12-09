<template>
  <div>
    <!-- การ์ดที่ 1: รูปจากเว็บ (ใส่ลิงก์ตรงๆ) -->
    <v-card width="350" class="mb-4">
      <v-img src="https://cdn.vuetifyjs.com/images/cards/docks.jpg" height="200"></v-img>
      <v-card-title class="primary--text">card 1</v-card-title>
    </v-card>

    <!-- การ์ดที่ 2: รูปที่เก็บในโปรเจกต์ (src/assets) ต้องใช้ require ให้ webpack หาไฟล์ให้ -->
    <v-card width="350">
      <v-img :src="require('../assets/logo.png')" height="200" contain></v-img>
      <v-card-title class="primary--text">card 2</v-card-title>
    </v-card>
  </div>
</template>

<script>
export default {}
</script>
