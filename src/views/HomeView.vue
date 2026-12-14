<template>
  <v-container>
    <div class="text-center my-6">
      <h1>INET Vue Workshop</h1>
      <div class="grey--text">ธนชาติ ชาติมนตรี (โอ๊ต)</div>
    </div>

    <!-- v-for: วนสร้างการ์ดของแต่ละ workshop กดแล้วไปหน้านั้น -->
    <v-row justify="center">
      <v-col cols="12" sm="6" md="3" v-for="workshop in workshops" :key="workshop.to">
        <v-card :to="workshop.to" class="text-center pa-4" height="100%">
          <v-icon size="48" color="primary">{{ workshop.icon }}</v-icon>
          <!-- word-break: normal = ตัดบรรทัดตามช่องว่าง ไม่ตัดกลางคำ (ค่าเดิมของ v-card-title ตัดกลางคำ) -->
          <v-card-title class="justify-center" style="word-break: normal">{{ workshop.title }}</v-card-title>
          <v-card-text>{{ workshop.detail }}</v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'Home',
  data() {
    return {
      workshops: [
        { title: 'Workshop 1: About', to: '/about', icon: 'mdi-account', detail: 'หน้าแนะนำตัว' },
        { title: 'Workshop 2: Grade', to: '/grade', icon: 'mdi-school', detail: 'กรอกคะแนนแล้วตัดเกรด' },
        { title: 'Workshop 3: Shop', to: '/shop', icon: 'mdi-store', detail: 'ดูสินค้า ใส่ตะกร้า สั่งซื้อ' },
        { title: 'Workshop 3: Manage', to: '/manage', icon: 'mdi-cog', detail: 'เพิ่ม แก้ ลบสินค้า และดู Order' }
      ]
    }
  }
}
</script>
