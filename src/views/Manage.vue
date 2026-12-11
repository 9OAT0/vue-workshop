<template>
  <v-container>
    <h1>จัดการสินค้าและ Order</h1>

    <shop-login v-if="!token" />

    <div v-if="token">
      <v-btn color="primary" class="mr-2" @click="showProduct()">สินค้า</v-btn>
      <v-btn color="primary" class="mr-2" @click="showOrder()">Order</v-btn>
      <v-btn color="error" @click="logout()">logout</v-btn>

      <!-- จัดการสินค้า -->
      <div v-if="page === 'product'" class="mt-4">
        <v-btn color="success" @click="newItem()">newItem</v-btn>
        <v-row class="mt-2">
          <v-col cols="12" sm="6" md="3" v-for="(item, index) in apidata" :key="index">
            <v-card>
              <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="200" contain></v-img>
              <v-card-title>{{ item.name }}</v-card-title>
              <v-card-text>
                <p>ราคา {{ item.price }} บาท</p>
                <p>stock {{ item.stock }} ชิ้น</p>
                <p>{{ item.description }}</p>
              </v-card-text>
              <v-card-actions>
                <v-btn color="success" @click="editItem(item)">edit</v-btn>
                <v-btn color="error" @click="deleteItem(item)">delete</v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </div>

      <!-- รายการ Order -->
      <div v-if="page === 'order'" class="mt-4">
        <p v-if="orders.length === 0">ยังไม่มี order</p>
        <v-card v-for="(item, index) in orders" :key="index" class="mb-4">
          <!-- สินค้าถูกลบไปแล้ว product จะเป็น null -->
          <v-card-title v-if="item.product">{{ item.product.name }}</v-card-title>
          <v-card-title v-else>(สินค้าถูกลบแล้ว)</v-card-title>
          <v-card-text>
            <p>ราคา {{ item.price }} บาท x {{ item.quantity }} ชิ้น = {{ item.total }} บาท</p>
            <p>วันที่สั่ง {{ new Date(item.createdAt).toLocaleString('th-TH') }}</p>
          </v-card-text>
        </v-card>
      </div>
    </div>

    <v-dialog v-model="dialogedit" max-width="500px">
      <v-card>
        <v-card-title>{{ savemode }}</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-text-field name="name" label="name" id="name" v-model="postdata.name"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field name="price" label="price" id="price" v-model="postdata.price"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field name="stock" label="stock" id="stock" v-model="postdata.stock"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field name="description" label="description" id="description" v-model="postdata.description"></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="error" text @click="closeItem()">cancel</v-btn>
          <v-btn color="info" text @click="saveSelect()">save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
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
      page: 'product', // product = หน้าสินค้า, order = หน้า Order
      apidata: [],
      orders: [],
      id: '',
      postdata: { // ชุดที่เอาไว้ส่งข้อมูล
        name: '',
        price: '',
        stock: '',
        description: ''
      },
      postdefault: { // ชุดที่เอาไว้เคลียข้อมูล
        name: '',
        price: '',
        stock: '',
        description: ''
      },
      dialogedit: false
    }
  },
  computed: {
    savemode() {
      return this.id === '' ? 'NewItem' : 'EditItem'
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
      this.showProduct()
    },
    logout() {
      localStorage.removeItem('token')
      this.token = null
    },
    showProduct() {
      this.page = 'product'
      this.getData()
    },
    showOrder() {
      this.page = 'order'
      this.getOrder()
    },
    newItem() {
      this.id = ''
      this.postdata = { ...this.postdefault }
      this.dialogedit = true
    },
    editItem(item) {
      this.id = item._id
      this.postdata = { ...item }
      this.dialogedit = true
    },
    closeItem() {
      this.id = ''
      this.postdata = { ...this.postdefault }
      this.dialogedit = false
    },
    saveSelect() {
      const { name, price, stock } = this.postdata
      if (name === '' || price === '' || stock === '') {
        alert('กรุณากรอก name, price, stock')
        return
      }
      // กรอกตัวอักษร Number() จะได้ NaN ซึ่งเทียบ >= 0 แล้วเป็น false เสมอ
      if (!(Number(price) >= 0) || !(Number(stock) >= 0) || !Number.isInteger(Number(stock))) {
        alert('price ต้องเป็นตัวเลข และ stock ต้องเป็นจำนวนเต็ม ไม่ติดลบ')
        return
      }

      if (this.id != '') {
        this.savePutdata()
      } else {
        this.savePostdata()
      }
    },

    // GET
    async getData() {
      try {
        const { data } = await this.axios.get('http://localhost:3000/api/v1/products', {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.apidata = data.data
      } catch (error) {
        this.showError(error)
      }
    },
    async getOrder() {
      try {
        const { data } = await this.axios.get('http://localhost:3000/api/v1/orders', {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.orders = data.data
      } catch (error) {
        this.showError(error)
      }
    },

    // POST
    async savePostdata() {
      try {
        const { data } = await this.axios.post('http://localhost:3000/api/v1/products', this.postdata, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        console.log(data)
        alert('save complete')
        this.getData()
        this.closeItem()
      } catch (error) {
        this.showError(error)
      }
    },

    // PUT
    async savePutdata() {
      try {
        const { data } = await this.axios.put('http://localhost:3000/api/v1/products/' + this.id, this.postdata, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        console.log(data)
        alert('update complete')
        this.getData()
        this.closeItem()
      } catch (error) {
        this.showError(error)
      }
    },

    // DELETE
    async deleteItem(item) {
      if (confirm('Delete ' + item.name)) {
        try {
          const { data } = await this.axios.delete('http://localhost:3000/api/v1/products/' + item._id, {
            headers: { Authorization: `Bearer ${this.token}` }
          })
          console.log(data)
          alert('Delete complete')
          this.getData()
        } catch (error) {
          this.showError(error)
        }
      }
    },

    showError(error) {
      console.log(error)
      alert(error.response ? error.response.data.message : 'error')
      // 401 = token หมดอายุ -> ให้ login ใหม่
      if (error.response && error.response.status === 401) this.logout()
    }
  }
}
</script>
