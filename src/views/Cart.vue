<template>
  <v-container>
    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <div v-if="token">
      <h2 class="mb-4">ตะกร้าสินค้า</h2>

      <!-- ตะกร้าว่าง: มีปุ่มพากลับไปเลือกสินค้า -->
      <div v-if="cart.length === 0" class="text-center grey--text my-12">
        <v-icon size="80" color="grey lighten-1">mdi-cart-outline</v-icon>
        <div class="mb-4">ยังไม่มีสินค้าในตะกร้า</div>
        <v-btn color="primary" to="/shop">ไปเลือกสินค้า</v-btn>
      </div>

      <!-- v-for: วนแสดงสินค้าในตะกร้า / index คือลำดับในตะกร้า ใช้บอกว่าจะลบอันไหน -->
      <v-card v-for="(item, index) in cart" :key="item._id" class="mb-3">
        <div class="d-flex pa-3">
          <!-- รูปสินค้า (ไม่มีรูปใช้ไอคอนแทน) -->
          <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" max-width="80" height="80"></v-img>
          <div v-else class="d-flex align-center justify-center grey lighten-3" style="width: 80px; height: 80px">
            <v-icon color="grey">mdi-image-off</v-icon>
          </div>

          <div class="ml-3 flex-grow-1">
            <div>{{ item.name }}</div>
            <div class="deep-orange--text">฿{{ item.price.toLocaleString() }}</div>

            <!-- ปุ่ม [-] จำนวน [+] แบบแอปซื้อขาย / กำลังสั่งซื้ออยู่จะกดไม่ได้ -->
            <div class="d-flex align-center mt-1">
              <v-btn small outlined icon :disabled="ordering" @click="minusItem(item, index)">
                <v-icon small>mdi-minus</v-icon>
              </v-btn>
              <span class="mx-3">{{ item.quantity }}</span>
              <v-btn small outlined icon :disabled="ordering" @click="plusItem(item)">
                <v-icon small>mdi-plus</v-icon>
              </v-btn>
            </div>
          </div>

          <!-- ลบสินค้านี้ออกทั้งหมด -->
          <v-btn icon color="grey" :disabled="ordering" @click="removeItem(index)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </div>
      </v-card>
    </div>

    <!-- แถบยอดรวมติดขอบล่างจอ (app = ให้ Vuetify จัดที่ให้ ไม่ทับเนื้อหา) -->
    <v-footer v-if="token && cart.length > 0" app color="white" elevation="8">
      <v-spacer></v-spacer>
      <div class="mr-4">
        รวม <span class="text-h6 deep-orange--text">฿{{ total.toLocaleString() }}</span>
      </div>
      <v-btn color="primary" large :loading="ordering" @click="saveOrder()">
        สั่งซื้อ ({{ count }})
      </v-btn>
    </v-footer>

    <!-- แถบแจ้งเตือนเล็กๆ ด้านล่าง แทน alert -->
    <v-snackbar v-model="snackbar" timeout="2000">{{ snackText }}</v-snackbar>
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
      ordering: false, // true = กำลังสั่งซื้ออยู่ กันกดซ้ำแล้วได้ order ซ้ำ
      snackbar: false,
      snackText: ''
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
    },
    // จำนวนชิ้นทั้งหมด (แสดงบนปุ่มสั่งซื้อ)
    count() {
      let sum = 0
      for (const item of this.cart) {
        sum = sum + item.quantity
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
    // แสดงแถบแจ้งเตือนด้านล่าง
    showSnack(text) {
      this.snackText = text
      this.snackbar = true
    },
    // เก็บตะกร้าลง Local Storage ต้องเรียกทุกครั้งที่ตะกร้าเปลี่ยน ไม่งั้นรีเฟรชแล้วค่าจะกลับไปเป็นอันเก่า
    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.cart))
      EventBus.$emit('cartChange') // บอก Toolbar ให้นับตัวเลขบนตะกร้าใหม่
    },
    plusItem(item) {
      // ห้ามเกินจำนวนที่มีใน stock
      if (item.quantity >= item.stock) {
        this.showSnack('สินค้ามีแค่ ' + item.stock + ' ชิ้น')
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
    // ส่งทั้งตะกร้าไปครั้งเดียว ได้ 1 Order ที่มีหลายสินค้า
    async saveOrder() {
      this.ordering = true

      // แปลงตะกร้าให้เป็นรูปแบบที่ API ต้องการ: [{ product: id, quantity }]
      const items = []
      for (const item of this.cart) {
        items.push({ product: item._id, quantity: item.quantity })
      }

      try {
        await this.axios.post(
          'http://localhost:3000/api/v1/orders',
          { items: items },
          { headers: { Authorization: `Bearer ${this.token}` } }
        )
        // สำเร็จ: ล้างตะกร้า
        this.cart = []
        this.saveCart()
        this.showSnack('สั่งซื้อสำเร็จ')
      } catch (error) {
        // ไม่สำเร็จ: API จะไม่ตัด stock เลยสักชิ้น ของในตะกร้ายังอยู่ครบ
        alert('สั่งซื้อไม่สำเร็จ: ' + (error.response?.data?.message || error.message))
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
