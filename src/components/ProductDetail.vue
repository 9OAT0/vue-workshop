<template>
  <div>
    <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="300" contain></v-img>
    <v-card-title>{{ item.name }}</v-card-title>
    <v-card-text>
      <div>ราคา {{ item.price }} บาท</div>
      <div>เหลือ {{ item.stock }} ชิ้น</div>
      <div>{{ item.description }}</div>
    </v-card-text>
  </div>
</template>

<script>
export default {
  // รับข้อมูลสินค้ามาจากหน้า Shop.vue
  props: ['item']
}
</script>
