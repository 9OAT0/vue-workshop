<template>
  <v-container>
    <h1>API CONNECT</h1>

    <!-- ยังไม่มี token -> ให้ login กับ backend (js-ex) ก่อน -->
    <v-card v-if="!token" max-width="400" class="pa-4 my-4">
      <v-card-title>Login</v-card-title>
      <v-text-field v-model="email" label="email"></v-text-field>
      <v-text-field v-model="password" label="password" type="password"></v-text-field>
      <v-btn color="primary" @click="login()">login</v-btn>
    </v-card>

    <div v-else>
      <div class="my-4">
        <v-btn color="success" class="mr-2" @click="newItem()">เพิ่มสินค้า</v-btn>
        <v-btn color="error" @click="logout()">logout</v-btn>
      </div>

      <!-- GET: แสดงสินค้าทั้งหมดจาก API -->
      <v-row>
        <v-col cols="3" v-for="(item, index) in apidata" :key="index">
          <v-card>
            <v-img v-if="item.image" :src="imageUrl(item.image)" height="200"></v-img>
            <v-card-title class="primary--text">{{ item.name }}</v-card-title>
            <v-card-text>
              ราคา {{ item.price }} บาท | เหลือ {{ item.stock }} ชิ้น
              <div>{{ item.description }}</div>
            </v-card-text>
            <v-card-actions>
              <v-btn color="success" @click="editItem(item)">edit</v-btn>
              <v-btn color="error" @click="deleteItem(item)">delete</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <!-- ฟอร์มเพิ่ม/แก้ไข ใช้ตัวเดียวกัน -->
    <v-dialog v-model="dialogedit" max-width="500px">
      <v-card>
        <v-card-title class="primary--text">{{ savemode }}</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="postdata.name" label="ชื่อสินค้า"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field v-model="postdata.price" label="ราคา" type="number"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field v-model="postdata.stock" label="จำนวนใน stock" type="number"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="postdata.description" label="รายละเอียด"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-file-input v-model="postdata.image" label="รูปสินค้า" accept="image/*"></v-file-input>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="error" @click="closeItem()">cancel</v-btn>
          <v-btn color="info" @click="saveSelect()">save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
// ที่อยู่ backend (js-ex) เปลี่ยนได้ในไฟล์ .env ด้วย VUE_APP_API_URL
const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:3000/api/v1'

export default {
  data() {
    return {
      email: '',
      password: '',
      token: localStorage.getItem('token'),
      apidata: [],
      id: '',
      dialogedit: false,
      postdata: { name: '', price: '', stock: '', description: '', image: null },
      // ค่าว่างไว้ล้างฟอร์มตอนกดเพิ่มสินค้าใหม่
      postdefault: { name: '', price: '', stock: '', description: '', image: null }
    }
  },
  computed: {
    // computed: คำนวณจากข้อมูลอื่น เปลี่ยนเองเมื่อ id เปลี่ยน
    savemode() {
      return this.id === '' ? 'New Item' : 'Edit Item'
    }
  },
  created() {
    if (this.token) this.getData()
  },
  methods: {
    // header ที่ต้องแนบไปทุกครั้ง: Authorization: Bearer <token>
    authHeader() {
      return { headers: { Authorization: 'Bearer ' + this.token } }
    },
    imageUrl(filename) {
      // รูปอยู่ที่ http://localhost:3000/images/<ชื่อไฟล์>
      return API_URL.replace('/api/v1', '') + '/images/' + filename
    },
    showError(error) {
      // backend ตอบ { status, message, data } -> เอา message มาแสดง
      const message = error.response ? error.response.data.message : error.message
      alert(message)
      // token หมดอายุ -> ให้ login ใหม่
      if (error.response && error.response.status === 401) this.logout()
    },

    async login() {
      try {
        const { data } = await this.axios.post(API_URL + '/login', {
          email: this.email,
          password: this.password
        })
        this.token = data.data.token
        localStorage.setItem('token', this.token)
        this.password = ''
        this.getData()
      } catch (error) {
        this.showError(error)
      }
    },
    logout() {
      this.token = null
      this.apidata = []
      localStorage.removeItem('token')
    },

    // GET - ดึงข้อมูล
    async getData() {
      try {
        const { data } = await this.axios.get(API_URL + '/products', this.authHeader())
        this.apidata = data.data
      } catch (error) {
        this.showError(error)
      }
    },

    newItem() {
      this.id = ''
      this.postdata = { ...this.postdefault }
      this.dialogedit = true
    },
    editItem(item) {
      this.id = item._id
      this.postdata = { ...item, image: null } // image ว่าง = ใช้รูปเดิม
      this.dialogedit = true
    },
    closeItem() {
      this.id = ''
      this.postdata = { ...this.postdefault }
      this.dialogedit = false
    },
    saveSelect() {
      if (this.id !== '') this.updateItem()
      else this.saveItem()
    },

    // แปลงข้อมูลฟอร์มเป็น form-data (เพราะต้องส่งไฟล์รูปได้)
    // ช่องที่ว่างจะไม่ส่งไป -> ตอนแก้ไขจะใช้ค่าเดิม
    toFormData() {
      const form = new FormData()
      for (const key of ['name', 'price', 'stock', 'description', 'image']) {
        const value = this.postdata[key]
        if (value !== '' && value !== null && value !== undefined) form.append(key, value)
      }
      return form
    },

    // POST - เพิ่มข้อมูล
    async saveItem() {
      try {
        await this.axios.post(API_URL + '/products', this.toFormData(), this.authHeader())
        alert('save complete')
        this.getData()
        this.closeItem()
      } catch (error) {
        this.showError(error)
      }
    },

    // PUT - แก้ไขข้อมูล
    async updateItem() {
      try {
        await this.axios.put(API_URL + '/products/' + this.id, this.toFormData(), this.authHeader())
        alert('update complete')
        this.getData()
        this.closeItem()
      } catch (error) {
        this.showError(error)
      }
    },

    // DELETE - ลบข้อมูล
    async deleteItem(item) {
      if (!confirm('Delete ' + item.name + ' ?')) return
      try {
        await this.axios.delete(API_URL + '/products/' + item._id, this.authHeader())
        alert('delete complete')
        this.getData()
      } catch (error) {
        this.showError(error)
      }
    }
  }
}
</script>
