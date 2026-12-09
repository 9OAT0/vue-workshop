<template>
  <v-app>
    <!-- หน้าที่ตรงกับ URL จะมาแสดงตรงนี้ (แถบด้านบนอยู่ใน views/Toolbar.vue) -->
    <router-view />
  </v-app>
</template>

<script>
export default {
  name: 'App'
}
</script>
