<template>
  <div>
    <h1>API CONNECT</h1>
    <!-- js-ex ต้อง login เอา token ก่อน -->
    <v-card v-if="!token" max-width="400">
      <v-card-text>
        <v-text-field name="email" label="email" id="email" v-model="email"></v-text-field>
        <v-text-field name="password" label="password" id="password" type="password" v-model="password"></v-text-field>
      </v-card-text>
      <v-card-actions>
        <v-btn color="primary" @click="login()">login</v-btn>
      </v-card-actions>
    </v-card>
    <v-btn color="success" @click="newItem()">newItem</v-btn>
    <v-row>
      <v-col cols="3"  v-for="(item, index) in apidata" :key="index">
    <div>
    <v-card width="350">
      <v-img src="https://www.thmeow.com/wp-content/uploads/2023/04/340337469_943703920416756_3638615782888507973_n-1300x975-600x450.jpg"></v-img>
      <v-card-title primary-title>
        {{item.name}} {{item.price}}
      </v-card-title>
      <v-card-actions>
            <v-btn color="success" @click="editItem(item)">edit</v-btn>
            <v-btn color="error" @click="deleteItem(item)">delete</v-btn>
      </v-card-actions>
    </v-card>
    </div>
    </v-col>
    </v-row>
    <v-dialog
      v-model="dialogedit"
      max-width="500px"

    >
      <v-card>
        <v-card-title primary-title>
          {{savemode}}
        </v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="6">
              <v-text-field
                name="name"
                label="name"
                id="name"
                v-model="postdata.name"
              ></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field
                name="price"
                label="price"
                id="price"
                v-model="postdata.price"
              ></v-text-field>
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
export default {
 data() {
  return {
    apidata:[],
    id:'',
    postdata:{ // ชุดที่เอาไว้ส่งข้อมูล
      name: '',
      price:''
    },
    postdefault:{ //ชุดที่เอาไว้เคลียข้อมูล
      name: '',
      price:''
    },
    dialogedit:false,
    email:'',
    password:'',
    token: localStorage.getItem('token')
  }
 },
 computed :{
  savemode (){
    return this.id === '' ? 'NewItem':'EditItem'
  }
 },
 created() {
  if(this.token) this.getData()
 },
 methods: {
  async login (){
    try {
      const {data} = await this.axios.post('http://localhost:3000/api/v1/login', {email: this.email, password: this.password})
      console.log(data);
      this.token = data.data.token
      localStorage.setItem('token', this.token)
      this.getData()
    } catch (error) {
      console.log(error)
      alert('error')
    }
  },
  newItem() {
    this.id = ''
    this.postdata = {...this.postdefault}
    this.dialogedit = true
  },
  editItem (item) {
    this.id = item._id
    this.postdata = {...item}
    this.dialogedit = true
  },
  closeItem() {
    this.id = ''
    this.postdata = {...this.postdefault}
    this.dialogedit = false
  },
  saveSelect() {
    if(this.id != ''){
      this.savePutdata()
    }else this.savePostdata()
  },
  getData() {
    this.axios.get('http://localhost:3000/api/v1/products',{
      headers:{
        Authorization: `Bearer ${this.token}`
      }
    }).then((respone) =>{
      console.log(respone.data)
      this.apidata = respone.data.data
    })
  },
 async savePostdata (){
    try {
      const {data} = await this.axios.post('http://localhost:3000/api/v1/products', this.postdata, {headers:{Authorization: `Bearer ${this.token}`}})
      console.log(data);
      alert('save complete')
      this.getData()
      this.closeItem()
    } catch (error) {
      console.log(error)
      alert('error')
    }
  },
  async savePutdata (){
    try {
      const {data} = await this.axios.put('http://localhost:3000/api/v1/products/'+this.id, this.postdata, {headers:{Authorization: `Bearer ${this.token}`}})
      console.log(data);
      alert('update complete')
      this.getData()
      this.closeItem()
    } catch (error) {
      console.log(error)
      alert('error')
    }
  },
 async deleteItem (item){
  if(confirm('Delete '+item.name))
    try {
      const {data} = await this.axios.delete('http://localhost:3000/api/v1/products/'+item._id, {headers:{Authorization: `Bearer ${this.token}`}})
      console.log(data);
      alert('Delete complete')
      this.getData()
      this.closeItem()
    } catch (error) {
      console.log(error)
      alert('error')
    }
  },
 }
}
</script>

<style>

</style>
