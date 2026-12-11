<template>
  <div>
    <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="300" contain></v-img>
    <v-card-title>{{ item.name }}</v-card-title>
    <v-card-text>
      <h3>ราคา {{ item.price }} บาท</h3>
      <p>เหลือ {{ item.stock }} ชิ้น</p>
      <p>{{ item.description }}</p>
    </v-card-text>
  </div>
</template>

<script>
export default {
  // รับข้อมูลสินค้ามาจากหน้า Shop.vue
  props: ['item']
}
</script>
