<template>
  <v-container>
    <h1>ตะกร้าสินค้า</h1>

    <shop-login v-if="!token" />

    <div v-if="token">
      <p v-if="cart.length === 0">ยังไม่มีสินค้าในตะกร้า</p>

      <v-card v-for="(item, index) in cart" :key="item._id" class="mb-4">
        <v-card-title>{{ item.name }}</v-card-title>
        <v-card-text>
          <p>ราคา {{ item.price }} บาท x {{ item.quantity }} ชิ้น = {{ item.price * item.quantity }} บาท</p>
          <p v-if="item.quantity > item.stock" class="error--text">สินค้าเหลือแค่ {{ item.stock }} ชิ้น</p>
        </v-card-text>
        <v-card-actions>
          <v-btn color="info" :disabled="ordering" @click="minusItem(item, index)">-</v-btn>
          <v-btn color="info" :disabled="ordering" @click="plusItem(item)">+</v-btn>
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
      token: localStorage.getItem('token'),
      cart: JSON.parse(localStorage.getItem('cart')) || [],
      ordering: false // กำลังสั่งซื้ออยู่ -> กดปุ่มซ้ำไม่ได้
    }
  },
  computed: {
    total() {
      let sum = 0
      for (const item of this.cart) {
        sum = sum + item.price * item.quantity
      }
      return sum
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
    // ดึงสินค้าล่าสุดมาอัพเดทราคากับ stock ในตะกร้า
    async getData() {
      try {
        const { data } = await this.axios.get('http://localhost:3000/api/v1/products', {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        const newcart = []
        for (const item of this.cart) {
          const product = data.data.find(product => product._id === item._id)
          // ไม่เจอ = สินค้าถูกลบไปแล้ว -> ไม่ใส่กลับเข้าตะกร้า
          if (product) {
            newcart.push({ _id: product._id, name: product.name, price: product.price, stock: product.stock, quantity: item.quantity })
          }
        }
        this.cart = newcart
        this.saveCart()
      } catch (error) {
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('token')
          this.token = null
        }
      }
    },
    saveCart() {
      localStorage.setItem('cart', JSON.stringify(this.cart))
      EventBus.$emit('cartChange')
    },
    plusItem(item) {
      if (item.quantity >= item.stock) {
        alert('สินค้ามีแค่ ' + item.stock + ' ชิ้น')
        return
      }
      item.quantity = item.quantity + 1
      this.saveCart()
    },
    minusItem(item, index) {
      if (item.quantity === 1) {
        this.removeItem(index)
        return
      }
      item.quantity = item.quantity - 1
      this.saveCart()
    },
    removeItem(index) {
      this.cart.splice(index, 1)
      this.saveCart()
    },
    // js-ex รับ order ทีละสินค้า -> ส่งทีละชิ้น สำเร็จแล้วค่อยเอาออกจากตะกร้า
    async saveOrder() {
      this.ordering = true
      try {
        while (this.cart.length > 0) {
          const item = this.cart[0]
          const { data } = await this.axios.post(
            'http://localhost:3000/api/v1/products/' + item._id + '/orders',
            { quantity: item.quantity },
            { headers: { Authorization: `Bearer ${this.token}` } }
          )
          console.log(data)
          this.removeItem(0)
        }
        alert('สั่งซื้อสำเร็จ')
      } catch (error) {
        console.log(error)
        // ชิ้นที่สั่งไม่สำเร็จยังอยู่ในตะกร้า
        alert('สั่งซื้อ ' + this.cart[0].name + ' ไม่สำเร็จ: ' + (error.response ? error.response.data.message : 'error'))
        this.getData()
      }
      this.ordering = false
    }
  }
}
</script>
