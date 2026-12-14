<template>
  <v-container>
    <h1>สินค้า</h1>

    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <!-- โหลดเสร็จแล้วแต่ไม่มีสินค้าเลย (เช็ค loaded ด้วย ไม่งั้นข้อความจะโผล่แวบหนึ่งตอนกำลังโหลด) -->
    <v-alert v-if="token && loaded && apidata.length === 0" type="info" outlined>
      ยังไม่มีสินค้า
    </v-alert>

    <v-row v-if="token">
      <!-- v-for: วนแสดงสินค้าทีละชิ้นเป็นการ์ด (มือถือแถวละ 1, จอกลาง 2, จอใหญ่ 4) -->
      <v-col cols="12" sm="6" md="3" v-for="item in apidata" :key="item._id">
        <v-card>
          <!-- API ส่งมาแค่ชื่อไฟล์รูป ต้องต่อ URL ข้างหน้าเอง -->
          <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="200" contain></v-img>
          <!-- ไม่มีรูป: ใส่ไอคอนแทนในกล่องสูง 200 เท่ากัน การ์ดจะได้สูงเท่ากันทุกใบ -->
          <div v-else class="d-flex align-center justify-center grey lighten-3" style="height: 200px">
            <v-icon size="64" color="grey">mdi-image-off</v-icon>
          </div>
          <v-card-title>{{ item.name }}</v-card-title>
          <v-card-text>
            <div>ราคา {{ item.price }} บาท</div>
            <!-- มีของ: บอกจำนวนที่เหลือ / ไม่มีของ: ขึ้นตัวแดงว่าหมด -->
            <div v-if="item.stock > 0">เหลือ {{ item.stock }} ชิ้น</div>
            <div v-else class="error--text">สินค้าหมด</div>
          </v-card-text>
          <v-card-actions>
            <v-btn text @click="showDetail(item)">รายละเอียด</v-btn>
            <!-- :disabled = กดไม่ได้เมื่อเงื่อนไขเป็นจริง (ของหมด) -->
            <v-btn text :disabled="item.stock < 1" @click="addCart(item)">ใส่ตะกร้า</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <product-detail :item="detail" />
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="error" text @click="dialog = false">ปิด</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import ShopLogin from '../components/ShopLogin.vue'
import ProductDetail from '../components/ProductDetail.vue'
import { EventBus } from '@/EventBus.js';

export default {
  components: {
    ShopLogin,
    ProductDetail
  },
  data() {
    return {
      token: this.$cookies.get('token'),
      apidata: [], // สินค้าทั้งหมดจาก API
      loaded: false, // โหลดสินค้าเสร็จแล้วหรือยัง
      detail: {}, // สินค้าที่กดดูรายละเอียด
      dialog: false
    }
  },
  created() {
    if (this.token) this.getData()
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
    // login สำเร็จแล้ว: อ่าน token จาก Cookie (ฟอร์ม login จะหายไปเอง) แล้วดึงสินค้า
    loginSuccess() {
      this.token = this.$cookies.get('token')
      this.getData()
    },
    // ดึงสินค้าทั้งหมดมาเก็บใน apidata ต้องแนบ token ไปด้วย ไม่งั้น API ไม่ให้ข้อมูล
    async getData() {
      try {
        const { data } = await this.axios.get('http://localhost:3000/api/v1/products', {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.apidata = data.data
        this.loaded = true
      } catch (error) {
        alert(error.response?.data?.message || error.message)
        // 401 = token หมดอายุ ลบทิ้งแล้วฟอร์ม login จะขึ้นมาเอง
        if (error.response?.status === 401) {
          this.$cookies.remove('token')
          this.token = null
        }
      }
    },
    // เก็บสินค้าที่กดไว้ใน detail (ส่งต่อให้ ProductDetail.vue ผ่าน props) แล้วเปิด dialog
    showDetail(item) {
      this.detail = item
      this.dialog = true
    },
    addCart(item) {
      // Local Storage เก็บได้แค่ข้อความ ต้องแปลงกลับเป็น array ก่อนใช้ / ยังไม่เคยมีตะกร้าให้เริ่มจาก array ว่าง
      const cart = JSON.parse(localStorage.getItem('cart')) || []

      // หาว่าสินค้านี้อยู่ในตะกร้าหรือยัง (ไม่เจอจะได้ undefined)
      const found = cart.find(product => product._id === item._id)

      if (found) {
        // มีแล้ว: ห้ามเกิน stock แล้วค่อยบวกจำนวน
        if (found.quantity >= item.stock) {
          alert('สินค้ามีแค่ ' + item.stock + ' ชิ้น')
          return
        }
        found.quantity = found.quantity + 1
      } else {
        // ยังไม่มี: เพิ่มเข้าไปใหม่ เริ่มที่ 1 ชิ้น
        cart.push({ _id: item._id, name: item.name, price: item.price, stock: item.stock, quantity: 1 })
      }

      // แปลง array เป็นข้อความแล้วเก็บกลับ
      localStorage.setItem('cart', JSON.stringify(cart))
      EventBus.$emit('cartChange') // บอก Toolbar ให้นับตัวเลขบนตะกร้าใหม่
      alert('ใส่ตะกร้าแล้ว')
    }
  }
}
</script>
