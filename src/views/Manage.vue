<template>
  <v-container>
    <h1>จัดการสินค้าและออเดอร์</h1>

    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <div v-if="token">
      <v-btn color="primary" class="mr-2" @click="showProduct()">สินค้า</v-btn>
      <v-btn color="primary" @click="showOrder()">ออเดอร์</v-btn>

      <!-- จัดการสินค้า -->
      <div v-if="page === 'product'" class="mt-4">
        <v-btn color="success" @click="newItem()">เพิ่มสินค้า</v-btn>
        <v-row class="mt-2">
          <v-col cols="12" sm="6" md="3" v-for="item in apidata" :key="item._id">
            <v-card>
              <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image" height="200" contain></v-img>
              <v-card-title>{{ item.name }}</v-card-title>
              <v-card-text>
                <div>ราคา {{ item.price }} บาท</div>
                <div>เหลือ {{ item.stock }} ชิ้น</div>
                <div>{{ item.description }}</div>
              </v-card-text>
              <v-card-actions>
                <v-btn color="success" @click="editItem(item)">แก้ไข</v-btn>
                <v-btn color="error" @click="deleteItem(item)">ลบ</v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </div>

      <!-- รายการ Order -->
      <div v-if="page === 'order'" class="mt-4">
        <p v-if="orders.length === 0">ยังไม่มีออเดอร์</p>
        <v-card v-for="item in orders" :key="item._id" class="mb-4">
          <!-- สินค้าที่ถูกลบไปแล้ว product จะเป็น null ถ้าไม่เช็คก่อนหน้าจะพัง -->
          <v-card-title v-if="item.product">{{ item.product.name }}</v-card-title>
          <v-card-title v-else>(สินค้าถูกลบแล้ว)</v-card-title>
          <v-card-text>
            <div>ราคา: {{ item.price }} บาท</div>
            <div>จำนวน: {{ item.quantity }}</div>
            <div>รวม: {{ item.total }} บาท</div>
          </v-card-text>
        </v-card>
      </div>
    </div>

    <!-- ฟอร์มเดียวใช้ทั้งเพิ่มและแก้ ดูจาก id ว่าตอนนี้ทำอันไหนอยู่ -->
    <v-dialog v-model="dialogedit" max-width="500px">
      <v-card>
        <v-card-title>{{ id === '' ? 'เพิ่มสินค้า' : 'แก้ไขสินค้า' }}</v-card-title>
        <v-card-text>
          <v-text-field v-model="postdata.name" label="ชื่อสินค้า"></v-text-field>
          <v-text-field v-model="postdata.price" label="ราคา (บาท)"></v-text-field>
          <v-text-field v-model="postdata.stock" label="จำนวน (ชิ้น)"></v-text-field>
          <v-text-field v-model="postdata.description" label="รายละเอียด"></v-text-field>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="error" text @click="dialogedit = false">ยกเลิก</v-btn>
          <v-btn color="info" text @click="saveSelect()">บันทึก</v-btn>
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
      token: this.$cookies.get('token'),
      page: 'product', // product = หน้าสินค้า, order = หน้า Order
      apidata: [],
      orders: [],
      id: '', // ว่าง = เพิ่มใหม่, มีค่า = กำลังแก้สินค้านั้น
      postdata: { name: '', price: '', stock: '', description: '' },
      dialogedit: false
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
    // login สำเร็จแล้ว: อ่าน token จาก Cookie (ฟอร์ม login จะหายไปเอง) แล้วเปิดหน้าสินค้า
    loginSuccess() {
      this.token = this.$cookies.get('token')
      this.showProduct()
    },
    showProduct() {
      this.page = 'product'
      this.getData()
    },
    showOrder() {
      this.page = 'order'
      this.getOrder()
    },
    // เพิ่มใหม่: ล้าง id กับฟอร์มให้ว่างก่อนเปิด
    newItem() {
      this.id = ''
      this.postdata = { name: '', price: '', stock: '', description: '' }
      this.dialogedit = true
    },
    // แก้: ใช้ { ...item } เพื่อคัดลอก ไม่งั้นพิมพ์ในฟอร์มแล้วการ์ดด้านหลังจะเปลี่ยนตามทั้งที่ยังไม่ save
    editItem(item) {
      this.id = item._id
      this.postdata = { ...item }
      this.dialogedit = true
    },
    // กด save: ตรวจค่าก่อน แล้วเลือกว่าจะเพิ่มหรือแก้
    saveSelect() {
      const { name, price, stock } = this.postdata
      if (name === '' || price === '' || stock === '') {
        alert('กรุณากรอกชื่อสินค้า ราคา และจำนวน')
        return
      }
      if (isNaN(price) || price < 0) {
        alert('ราคาต้องเป็นตัวเลข และไม่ติดลบ')
        return
      }
      // Number.isInteger: เช็คว่าเป็นจำนวนเต็ม (ค่าจากช่องกรอกเป็นข้อความ ต้องแปลงด้วย Number ก่อน)
      if (!Number.isInteger(Number(stock)) || stock < 0) {
        alert('จำนวนต้องเป็นจำนวนเต็ม และไม่ติดลบ')
        return
      }

      if (this.id === '') {
        this.savePostdata()
      } else {
        this.savePutdata()
      }
    },

    // GET: ดึงสินค้าทั้งหมด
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
    // GET: ดึง order ทั้งหมด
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

    // POST: เพิ่มสินค้าใหม่ เสร็จแล้วปิดฟอร์มและดึงสินค้าใหม่
    async savePostdata() {
      try {
        await this.axios.post('http://localhost:3000/api/v1/products', this.postdata, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.dialogedit = false
        this.getData()
      } catch (error) {
        this.showError(error)
      }
    },
    // PUT: แก้สินค้า ต้องต่อ id ท้าย URL ให้ API รู้ว่าแก้ตัวไหน
    async savePutdata() {
      try {
        await this.axios.put('http://localhost:3000/api/v1/products/' + this.id, this.postdata, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.dialogedit = false
        this.getData()
      } catch (error) {
        this.showError(error)
      }
    },
    // DELETE: ถามก่อนลบ กด cancel จะไม่ทำอะไร
    async deleteItem(item) {
      if (!confirm('ลบ ' + item.name + ' ?')) return
      try {
        await this.axios.delete('http://localhost:3000/api/v1/products/' + item._id, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.getData()
      } catch (error) {
        this.showError(error)
      }
    },

    // ใช้ร่วมกันทุก API ในหน้านี้
    showError(error) {
      alert(error.response?.data?.message || error.message)
      // 401 = token หมดอายุ ลบทิ้งแล้วฟอร์ม login จะขึ้นมาเอง
      if (error.response?.status === 401) {
        this.$cookies.remove('token')
        this.token = null
        this.dialogedit = false
      }
    }
  }
}
</script>
