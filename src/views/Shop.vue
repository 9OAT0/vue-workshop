<template>
  <v-container>
    <h1>สินค้า</h1>

    <!-- js-ex ต้อง login เอา token ก่อน -->
    <shop-login v-if="!token" />

    <v-row v-if="token">
      <v-col cols="12" sm="6" md="3" v-for="(item, index) in apidata" :key="index">
        <v-card>
          <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="200" contain></v-img>
          <v-card-title>{{ item.name }}</v-card-title>
          <v-card-text>
            <h3>ราคา {{ item.price }} บาท</h3>
            <p v-if="item.stock > 0">เหลือ {{ item.stock }} ชิ้น</p>
            <p v-else class="error--text">สินค้าหมด</p>
          </v-card-text>
          <v-card-actions>
            <v-btn color="info" @click="showDetail(item)">รายละเอียด</v-btn>
            <v-btn color="success" :disabled="item.stock < 1" @click="addCart(item)">ใส่ตะกร้า</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <!-- props: ส่งสินค้าที่เลือกให้ component ลูก -->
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
import { EventBus } from '@/EventBus'

export default {
  components: {
    ShopLogin,
    ProductDetail
  },
  data() {
    return {
      token: localStorage.getItem('token'),
      apidata: [],
      detail: {},
      dialog: false
    }
  },
  created() {
    if (this.token) this.getData()
  },
  mounted() {
    EventBus.$on('loginSuccess', this.loginSuccess)
  },
  beforeDestroy() {
    EventBus.$off('loginSuccess', this.loginSuccess)
  },
  methods: {
    loginSuccess() {
      this.token = localStorage.getItem('token')
      this.getData()
    },
    async getData() {
      try {
        const { data } = await this.axios.get('http://localhost:3000/api/v1/products', {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.apidata = data.data
      } catch (error) {
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
        // 401 = token หมดอายุ -> ลบทิ้งแล้วให้ login ใหม่
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('token')
          this.token = null
        }
      }
    },
    showDetail(item) {
      this.detail = item
      this.dialog = true
    },
    addCart(item) {
      // ตะกร้าเก็บใน Local Storage ซึ่งเก็บได้แค่ข้อความ
      // ตอนอ่านใช้ JSON.parse (ข้อความ -> array) ตอนเก็บใช้ JSON.stringify (array -> ข้อความ)
      const cart = JSON.parse(localStorage.getItem('cart')) || []
      const incart = cart.find(product => product._id === item._id)

      if (incart && incart.quantity >= item.stock) {
        alert('สินค้ามีแค่ ' + item.stock + ' ชิ้น')
        return
      }

      if (incart) {
        incart.quantity = incart.quantity + 1
      } else {
        cart.push({ _id: item._id, name: item.name, price: item.price, stock: item.stock, quantity: 1 })
      }
      localStorage.setItem('cart', JSON.stringify(cart))
      EventBus.$emit('cartChange') // บอก Toolbar ให้เปลี่ยนตัวเลขตะกร้า
      alert('ใส่ตะกร้าแล้ว')
    }
  }
}
</script>
