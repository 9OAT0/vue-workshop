<template>
  <v-container>
    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <v-card v-if="token">
      <v-card-title>
        <v-icon class="mr-2">mdi-store-cog</v-icon>
        จัดการร้านค้า
      </v-card-title>

      <!-- แท็บ: กดแล้วเปลี่ยน page และดึงข้อมูลของแท็บนั้น -->
      <v-tabs>
        <v-tab @click="showProduct()">สินค้า</v-tab>
        <v-tab @click="showOrder()">ออเดอร์</v-tab>
      </v-tabs>
      <v-divider></v-divider>

      <!-- จัดการสินค้า: แสดงเป็นตาราง -->
      <div v-if="page === 'product'" class="pa-4">
        <v-btn color="primary" @click="newItem()">
          <v-icon left>mdi-plus</v-icon>
          เพิ่มสินค้า
        </v-btn>
        <p v-if="apidata.length === 0" class="grey--text mt-4">ยังไม่มีสินค้า</p>

        <v-simple-table v-else class="mt-2">
          <thead>
            <tr>
              <th>รูป</th>
              <th>ชื่อสินค้า</th>
              <th>ราคา</th>
              <th>คงเหลือ</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in apidata" :key="item._id">
              <!-- รูปเล็กๆ (tile = สี่เหลี่ยม ไม่ใช่วงกลม) ไม่มีรูปใช้ไอคอนแทน -->
              <td>
                <v-avatar tile size="48" color="grey lighten-3" class="my-1">
                  <v-img v-if="item.image" :src="'http://localhost:3000/images/' + item.image"></v-img>
                  <v-icon v-else color="grey">mdi-image-off</v-icon>
                </v-avatar>
              </td>
              <td>{{ item.name }}</td>
              <td>฿{{ item.price.toLocaleString() }}</td>
              <!-- ของหมดขึ้นตัวแดง -->
              <td :class="item.stock < 1 ? 'error--text' : ''">{{ item.stock }}</td>
              <td class="text-right">
                <v-btn icon color="primary" @click="editItem(item)"><v-icon>mdi-pencil</v-icon></v-btn>
                <v-btn icon color="error" @click="deleteItem(item)"><v-icon>mdi-delete</v-icon></v-btn>
              </td>
            </tr>
          </tbody>
        </v-simple-table>
      </div>

      <!-- รายการ Order: แสดงเป็นตาราง -->
      <div v-if="page === 'order'" class="pa-4">
        <p v-if="orders.length === 0" class="grey--text">ยังไม่มีออเดอร์</p>

        <v-simple-table v-else>
          <thead>
            <tr>
              <th>เวลา</th>
              <th>สินค้า</th>
              <th>รวม</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in orders" :key="item._id">
              <!-- createdAt = เวลาที่สั่ง (API ส่งมาเป็นข้อความ ต้องแปลงเป็น Date ก่อนค่อยจัดรูปแบบแบบไทย) -->
              <td class="text-no-wrap">{{ new Date(item.createdAt).toLocaleString('th-TH') }}</td>
              <!-- 1 Order มีหลายสินค้า: วนแสดงทีละบรรทัด (ชื่อกับราคาเก็บไว้ใน Order แล้ว ลบสินค้าทีหลังก็ยังแสดงได้) -->
              <td class="py-2">
                <div v-for="line in item.items" :key="line.product">
                  {{ line.name }} x {{ line.quantity }}
                  <span class="grey--text">(฿{{ (line.price * line.quantity).toLocaleString() }})</span>
                </div>
              </td>
              <td class="deep-orange--text">฿{{ item.total.toLocaleString() }}</td>
              <td class="text-right">
                <v-btn icon color="error" @click="deleteOrder(item)"><v-icon>mdi-delete</v-icon></v-btn>
              </td>
            </tr>
          </tbody>
        </v-simple-table>
      </div>
    </v-card>

    <!-- ฟอร์มเดียวใช้ทั้งเพิ่มและแก้ ดูจาก id ว่าตอนนี้ทำอันไหนอยู่ -->
    <v-dialog v-model="dialogedit" max-width="500px">
      <v-card>
        <v-card-title>{{ id === '' ? 'เพิ่มสินค้า' : 'แก้ไขสินค้า' }}</v-card-title>
        <v-card-text>
          <v-text-field v-model="postdata.name" label="ชื่อสินค้า" outlined></v-text-field>
          <v-text-field v-model="postdata.price" label="ราคา (บาท)" outlined></v-text-field>
          <v-text-field v-model="postdata.stock" label="จำนวน (ชิ้น)" outlined></v-text-field>
          <v-textarea v-model="postdata.description" label="รายละเอียด" outlined rows="3"></v-textarea>

          <!-- ตอนแก้: โชว์รูปเดิมไว้ให้ดู (ไม่เลือกรูปใหม่ = ใช้รูปเดิม) -->
          <v-img v-if="postdata.image && !file" :src="'http://localhost:3000/images/' + postdata.image"
            height="120" contain class="mb-2"></v-img>
          <!-- เลือกไฟล์รูป: ไฟล์ที่เลือกจะอยู่ใน file -->
          <v-file-input v-model="file" accept="image/*" label="รูปสินค้า" prepend-icon="mdi-camera" outlined
            show-size></v-file-input>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogedit = false">ยกเลิก</v-btn>
          <v-btn color="primary" @click="saveSelect()">บันทึก</v-btn>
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
      file: null, // ไฟล์รูปที่เลือก (null = ไม่ได้เลือก)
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
      this.file = null
      this.dialogedit = true
    },
    // แก้: ใช้ { ...item } เพื่อคัดลอก ไม่งั้นพิมพ์ในฟอร์มแล้วการ์ดด้านหลังจะเปลี่ยนตามทั้งที่ยังไม่ save
    editItem(item) {
      this.id = item._id
      this.postdata = { ...item }
      this.file = null
      this.dialogedit = true
    },
    // มีไฟล์รูป ต้องส่งแบบ FormData (form-data) แทน JSON ธรรมดา
    makeForm() {
      const form = new FormData()
      form.append('name', this.postdata.name)
      form.append('price', this.postdata.price)
      form.append('stock', this.postdata.stock)
      form.append('description', this.postdata.description || '')
      // เลือกรูปมาค่อยแนบ (ชื่อ 'image' ต้องตรงกับ upload.single('image') ฝั่ง API)
      if (this.file) form.append('image', this.file)
      return form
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
        await this.axios.post('http://localhost:3000/api/v1/products', this.makeForm(), {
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
        await this.axios.put('http://localhost:3000/api/v1/products/' + this.id, this.makeForm(), {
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

    // DELETE: ลบ order (API จะคืน stock ให้สินค้าเอง) ถามก่อนลบ
    async deleteOrder(item) {
      if (!confirm('ลบออเดอร์นี้ ?')) return
      try {
        await this.axios.delete('http://localhost:3000/api/v1/orders/' + item._id, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.getOrder()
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
