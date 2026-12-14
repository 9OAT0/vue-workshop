<template>
  <div>
    <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="300"></v-img>
    <!-- ไม่มีรูป: ใส่ไอคอนแทน -->
    <div v-else class="d-flex align-center justify-center grey lighten-3" style="height: 300px">
      <v-icon size="80" color="grey">mdi-image-off</v-icon>
    </div>

    <v-card-title>{{ item.name }}</v-card-title>
    <v-card-text>
      <!-- item.price อาจยังไม่มีตอนเปิดหน้าครั้งแรก (detail เริ่มเป็น {}) เลยเช็คก่อน -->
      <div v-if="item.price !== undefined" class="text-h5 deep-orange--text mb-2">฿{{ item.price.toLocaleString() }}</div>
      <div v-if="item.stock > 0">เหลือ {{ item.stock }} ชิ้น</div>
      <div v-else class="error--text">สินค้าหมด</div>

      <v-divider class="my-3"></v-divider>
      <div class="font-weight-bold mb-1">รายละเอียดสินค้า</div>
      <div>{{ item.description || '-' }}</div>
    </v-card-text>
  </div>
</template>

<script>
export default {
  // รับข้อมูลสินค้ามาจากหน้า Shop.vue
  props: ['item']
}
</script>
