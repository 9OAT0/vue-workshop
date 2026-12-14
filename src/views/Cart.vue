<template>
  <v-container>
    <h1>ตะกร้าสินค้า</h1>

    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <div v-if="token">
      <p v-if="cart.length === 0">ยังไม่มีสินค้าในตะกร้า</p>

      <!-- v-for: วนแสดงสินค้าในตะกร้า / index คือลำดับในตะกร้า ใช้บอกว่าจะลบอันไหน -->
      <v-card v-for="(item, index) in cart" :key="item._id" class="mb-4">
        <v-card-title>{{ item.name }}</v-card-title>
        <v-card-text>
          <div>ราคา: {{ item.price }} บาท</div>
          <div>จำนวน: {{ item.quantity }}</div>
          <div>รวม: {{ item.price * item.quantity }} บาท</div>
        </v-card-text>
        <!-- ปุ่มต้องอยู่ข้างใน v-for ถึงจะรู้จัก item กับ index / กำลังสั่งซื้ออยู่จะกดไม่ได้ -->
        <v-card-actions>
          <v-btn color="primary" :disabled="ordering" @click="minusItem(item, index)">-</v-btn>
          <v-btn color="primary" :disabled="ordering" @click="plusItem(item)">+</v-btn>
          <v-btn color="error" :disabled="ordering" @click="removeItem(index)">ลบ</v-btn>
        </v-card-actions>
      </v-card>

      <div v-if="cart.length > 0">
        <h2>รวมทั้งหมด {{ total }} บาท</h2>
        <v-btn color="success" :disabled="ordering" @click="saveOrder()">สั่งซื้อ</v-btn>
      </div>
    </div>
  </v-container>
</template>

<script>
import ShopLogin from '../components/ShopLogin.vue'
import { EventBus } from '@/EventBus'

export default {
  components: {
    ShopLogin
  },
  data() {
    return {
      token: this.$cookies.get('token'),
      cart: JSON.parse(localStorage.getItem('cart')) || [],
      ordering: false // true = กำลังสั่งซื้ออยู่ กันกดซ้ำแล้วได้ order ซ้ำ
    }
  },
  computed: {
    // ยอดรวม: คำนวณใหม่ให้เองทุกครั้งที่ตะกร้าเปลี่ยน
    total() {
      let sum = 0
      for (const item of this.cart) {
        sum = sum + item.price * item.quantity
      }
      return sum
    }
  },
  // รอฟัง event จาก ShopLogin.vue
  mounted() {
    EventBus.$on('loginSuccess', this.loginSuccess)
  },
  // ออกจากหน้าแล้วเลิกฟัง ไม่งั้นกลับมาหน้านี้อีกจะทำงานซ้ำหลายรอบ
  beforeDestroy() {
    EventBus.$off('loginSuccess', this.loginSuccess)
  },
  methods: {
    // login สำเร็จแล้ว: อ่าน token จาก Cookie (ฟอร์ม login จะหายไปเอง)
    loginSuccess() {
      this.token = this.$cookies.get('token')
    },
    // เก็บตะกร้าลง Local Storage ต้องเรียกทุกครั้งที่ตะกร้าเปลี่ยน ไม่งั้นรีเฟรชแล้วค่าจะกลับไปเป็นอันเก่า
    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.cart))
      EventBus.$emit('cartChange') // บอก Toolbar ให้นับตัวเลขบนตะกร้าใหม่
    },
    plusItem(item) {
      // ห้ามเกินจำนวนที่มีใน stock
      if (item.quantity >= item.stock) {
        alert('สินค้ามีแค่ ' + item.stock + ' ชิ้น')
        return
      }
      item.quantity = item.quantity + 1
      this.saveCart()
    },
    minusItem(item, index) {
      // เหลือชิ้นเดียวแล้วกดลบอีก = เอาออกจากตะกร้า
      if (item.quantity === 1) {
        this.removeItem(index)
        return
      }
      item.quantity = item.quantity - 1
      this.saveCart()
    },
    removeItem(index) {
      // splice(ตำแหน่ง, จำนวนที่จะลบ)
      this.cart.splice(index, 1)
      this.saveCart()
    },
    // API รับ order ทีละสินค้า เลยต้องส่งทีละอันจนกว่าตะกร้าจะหมด
    async saveOrder() {
      this.ordering = true
      try {
        while (this.cart.length > 0) {
          const item = this.cart[0] // หยิบอันแรกมาสั่งเสมอ
          await this.axios.post(
            'http://localhost:3000/api/v1/products/' + item._id + '/orders',
            { quantity: item.quantity },
            { headers: { Authorization: `Bearer ${this.token}` } }
          )
          this.removeItem(0) // สั่งสำเร็จแล้วค่อยเอาออก อันถัดไปจะเลื่อนมาเป็นอันแรก
        }
        alert('สั่งซื้อสำเร็จ')
      } catch (error) {
        // อันที่สั่งไม่สำเร็จจะหยุดตรงนี้ และยังอยู่ในตะกร้า
        alert('สั่งซื้อ ' + this.cart[0].name + ' ไม่สำเร็จ: ' + (error.response?.data?.message || error.message))
        // 401 = token หมดอายุ ลบทิ้งแล้วฟอร์ม login จะขึ้นมาเอง (ของในตะกร้ายังอยู่)
        if (error.response?.status === 401) {
          this.$cookies.remove('token')
          this.token = null
        }
      }
      this.ordering = false
    }
  }
}
</script>
