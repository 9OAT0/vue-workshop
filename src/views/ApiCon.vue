<template>
  <div>
    <h1>API CONNECT</h1>

    <!-- ยังไม่มี token -> login กับ backend (js-ex) ก่อน -->
    <v-card v-if="!token" max-width="400" class="pa-4">
      <v-card-title>Login</v-card-title>
      <v-text-field v-model="email" label="email"></v-text-field>
      <v-text-field v-model="password" label="password" type="password"></v-text-field>
      <v-btn color="primary" @click="login()">login</v-btn>
    </v-card>

    <div v-else>
      <v-btn color="success" @click="newItem()">newItem</v-btn>
      <v-btn color="error" @click="logout()">logout</v-btn>
      <v-row>
        <v-col cols="3" v-for="(item, index) in apidata" :key="index">
          <v-card width="350">
            <v-img v-if="item.image" :src="imageUrl(item.image)" height="200"></v-img>
            <v-card-title class="primary--text">
              {{ item.name }} {{ item.price }} บาท
            </v-card-title>
            <v-card-text>stock {{ item.stock }} | {{ item.description }}</v-card-text>
            <v-card-actions>
              <v-btn color="success" @click="editItem(item)">edit</v-btn>
              <v-btn color="error" @click="deleteItem(item)">delete</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <v-dialog v-model="dialogedit" max-width="500px">
      <v-card>
        <v-card-title class="primary--text">{{ savemode }}</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="6">
              <v-text-field name="name" label="name" id="name" v-model="postdata.name"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field name="price" label="price" id="price" v-model="postdata.price"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field name="stock" label="stock" id="stock" v-model="postdata.stock"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field name="description" label="description" id="description" v-model="postdata.description"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-file-input label="image" accept="image/*" v-model="postdata.image"></v-file-input>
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
  </div>
</template>

<script>
const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:3000/api/v1'

export default {
  data() {
    return {
      apidata: [],
      id: '',
      postdata: { // postdata = ข้อมูลในฟอร์ม
        name: '',
        price: '',
        stock: '',
        description: '',
        image: null
      },
      postdefault: { // postdefault = ค่าว่าง ไว้ล้างฟอร์ม
        name: '',
        price: '',
        stock: '',
        description: '',
        image: null
      },
      dialogedit: false,
      email: '',
      password: '',
      token: localStorage.getItem('token')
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
  methods: {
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
      if (this.id === '') {
        this.savePostdata()
      } else {
        this.updatePostdata()
      }
    },

    // GET
    getData() {
      this.axios.get(API_URL + '/products', {
        headers: {
          Authorization: 'Bearer ' + this.token
        }
      }).then((respone) => {
        console.log(respone.data)
        this.apidata = respone.data.data
      }).catch((error) => {
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
      })
    },

    // POST
    async savePostdata() {
      try {
        const { data } = await this.axios.post(API_URL + '/products', this.toFormData(), {
          headers: {
            Authorization: 'Bearer ' + this.token
          }
        })
        console.log(data)
        alert('save complete')
        this.getData()
        this.closeItem()
      } catch (error) {
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
      }
    },

    // PUT
    async updatePostdata() {
      try {
        const { data } = await this.axios.put(API_URL + '/products/' + this.id, this.toFormData(), {
          headers: {
            Authorization: 'Bearer ' + this.token
          }
        })
        console.log(data)
        alert('update complete')
        this.getData()
        this.closeItem()
      } catch (error) {
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
      }
    },

    // DELETE
    async deleteItem(item) {
      if (confirm('Delete ' + item.name)) {
        try {
          const { data } = await this.axios.delete(API_URL + '/products/' + item._id, {
            headers: {
              Authorization: 'Bearer ' + this.token
            }
          })
          console.log(data)
          alert('delete complete')
          this.getData()
        } catch (error) {
          console.log(error)
          alert(error.response ? error.response.data.message : 'error')
        }
      }
    },

    // ส่วนที่ต่างจากคลิป: backend (js-ex) ต้อง login เอา token และส่งรูปแบบ form-data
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
        console.log(error)
        alert(error.response ? error.response.data.message : 'error')
      }
    },
    logout() {
      this.token = null
      this.apidata = []
      localStorage.removeItem('token')
    },
    toFormData() {
      const form = new FormData()
      for (const key of ['name', 'price', 'stock', 'description', 'image']) {
        const value = this.postdata[key]
        if (value !== '' && value !== null && value !== undefined) form.append(key, value) // ช่องว่าง = ไม่ส่ง
      }
      return form
    },
    imageUrl(filename) {
      return API_URL.replace('/api/v1', '') + '/images/' + filename
    }
  }
}
</script>
