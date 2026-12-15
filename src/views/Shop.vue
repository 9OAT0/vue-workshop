<template>
  <v-container>
    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <div v-if="token">
      <!-- ช่องค้นหา: พิมพ์แล้ว search เปลี่ยน -> filtered (computed) คำนวณใหม่ให้เอง -->
      <v-text-field
        v-model="search"
        placeholder="ค้นหาสินค้า"
        prepend-inner-icon="mdi-magnify"
        solo
        clearable
        hide-details
        class="mb-4"
      ></v-text-field>

      <!-- โหลดเสร็จแล้วแต่ไม่มีสินค้าที่ตรง (เช็ค loaded ด้วย ไม่งั้นข้อความจะโผล่แวบหนึ่งตอนกำลังโหลด) -->
      <div v-if="loaded && filtered.length === 0" class="text-center grey--text my-12">
        <v-icon size="64" color="grey lighten-1">mdi-package-variant</v-icon>
        <div>ไม่พบสินค้า</div>
      </div>

      <!-- มือถือแถวละ 2, จอกลาง 3, จอใหญ่ 4 แบบแอปซื้อขาย -->
      <v-row dense>
        <v-col cols="6" sm="4" md="3" v-for="item in filtered" :key="item._id">
          <!-- กดที่การ์ดเพื่อดูรายละเอียด -->
          <v-card height="100%" @click="showDetail(item)">
            <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="160"></v-img>
            <!-- ไม่มีรูป: ใส่ไอคอนแทนในกล่องสูงเท่ากัน การ์ดจะได้สูงเท่ากันทุกใบ -->
            <div v-else class="d-flex align-center justify-center grey lighten-3" style="height: 160px">
              <v-icon size="48" color="grey">mdi-image-off</v-icon>
            </div>

            <v-card-text>
              <div class="text-body-2 black--text">{{ item.name }}</div>
              <!-- toLocaleString: ใส่ลูกน้ำให้ตัวเลข เช่น 1500 -> 1,500 -->
              <div class="text-h6 deep-orange--text">฿{{ item.price.toLocaleString() }}</div>
              <div v-if="item.stock > 0" class="text-caption">เหลือ {{ item.stock }} ชิ้น</div>
              <div v-else class="text-caption error--text">สินค้าหมด</div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <!-- หน้ารายละเอียดสินค้า -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <product-detail :item="detail" />

        <!-- เลือกจำนวน: ปุ่ม - ห้ามต่ำกว่า 1, ปุ่ม + ห้ามเกิน stock -->
        <div v-if="detail.stock > 0" class="d-flex align-center px-4 pb-2">
          <span class="mr-4">จำนวน</span>
          <v-btn icon small outlined :disabled="qty <= 1" @click="qty = qty - 1"><v-icon>mdi-minus</v-icon></v-btn>
          <span class="mx-4 text-h6">{{ qty }}</span>
          <v-btn icon small outlined :disabled="qty >= detail.stock" @click="qty = qty + 1"><v-icon>mdi-plus</v-icon></v-btn>
        </div>

        <v-card-actions>
          <v-btn text @click="dialog = false">ปิด</v-btn>
          <v-spacer></v-spacer>
          <!-- ของหมดกดไม่ได้ -->
          <v-btn color="primary" :disabled="detail.stock < 1" @click="addCart(detail)">
            <v-icon left>mdi-cart-plus</v-icon>
            ใส่ตะกร้า
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- แถบแจ้งเตือนเล็กๆ ด้านล่าง แทน alert จะได้ไม่ต้องกดปิด -->
    <v-snackbar v-model="snackbar" timeout="2000">{{ snackText }}</v-snackbar>
  </v-container>
</template>

<script>
import ShopLogin from '../components/ShopLogin.vue'
import ProductDetail from '../components/ProductDetail.vue'
import { EventBus } from '@/EventBus'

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
      search: '', // คำที่พิมพ์ในช่องค้นหา
      detail: {}, // สินค้าที่กดดูรายละเอียด
      qty: 1, // จำนวนที่เลือกใน dialog
      dialog: false,
      snackbar: false,
      snackText: ''
    }
  },
  computed: {
    // สินค้าที่ชื่อมีคำที่ค้นหา (ไม่สนตัวพิมพ์เล็ก/ใหญ่) / ยังไม่ได้พิมพ์ก็แสดงทั้งหมด
    filtered() {
      if (!this.search) return this.apidata
      return this.apidata.filter(item => item.name.toLowerCase().includes(this.search.toLowerCase()))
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
      this.qty = 1 // เปิดใหม่ทุกครั้งเริ่มที่ 1 ชิ้น
      this.dialog = true
    },
    // แสดงแถบแจ้งเตือนด้านล่าง
    showSnack(text) {
      this.snackText = text
      this.snackbar = true
    },
    addCart(item) {
      // Local Storage เก็บได้แค่ข้อความ ต้องแปลงกลับเป็น array ก่อนใช้ / ยังไม่เคยมีตะกร้าให้เริ่มจาก array ว่าง
      const cart = JSON.parse(localStorage.getItem('cart')) || []

      // หาว่าสินค้านี้อยู่ในตะกร้าหรือยัง (ไม่เจอจะได้ undefined)
      const found = cart.find(product => product._id === item._id)

      if (found) {
        // มีแล้ว: ของในตะกร้า + ที่เลือกเพิ่ม ต้องไม่เกิน stock แล้วค่อยบวกจำนวน
        if (found.quantity + this.qty > item.stock) {
          this.showSnack('สินค้ามีแค่ ' + item.stock + ' ชิ้น (ในตะกร้ามีแล้ว ' + found.quantity + ' ชิ้น)')
          return
        }
        found.quantity = found.quantity + this.qty
      } else {
        // ยังไม่มี: เพิ่มเข้าไปใหม่ตามจำนวนที่เลือก (เก็บรูปไว้ด้วย หน้าตะกร้าจะได้แสดงรูป)
        cart.push({ _id: item._id, name: item.name, price: item.price, stock: item.stock, image: item.image, quantity: this.qty })
      }

      // แปลง array เป็นข้อความแล้วเก็บกลับ
      localStorage.setItem('cart', JSON.stringify(cart))
      EventBus.$emit('cartChange') // บอก Toolbar ให้นับตัวเลขบนตะกร้าใหม่
      this.dialog = false
      this.showSnack('ใส่ตะกร้าแล้ว')
    }
  }
}
</script>
