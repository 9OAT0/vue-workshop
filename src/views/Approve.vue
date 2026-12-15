<template>
  <v-container>
    <!-- ยังไม่มี token ให้ login ก่อน -->
    <shop-login v-if="!token" />

    <v-card v-if="token">
      <v-card-title>
        <v-icon class="mr-2">mdi-account-check</v-icon>
        อนุมัติสมาชิก
      </v-card-title>
      <v-divider></v-divider>

      <div class="pa-4">
        <p v-if="users.length === 0" class="grey--text">ยังไม่มีสมาชิก</p>

        <v-simple-table v-else>
          <thead>
            <tr>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>สถานะ</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user._id">
              <td>{{ user.name || '-' }}</td>
              <td>{{ user.email }}</td>
              <!-- approve แล้วเป็นสีเขียว ยังไม่ approve เป็นสีส้ม -->
              <td>
                <v-chip v-if="user.approve" small color="success">อนุมัติแล้ว</v-chip>
                <v-chip v-else small color="warning">รออนุมัติ</v-chip>
              </td>
              <!-- ปุ่มอนุมัติ โชว์เฉพาะคนที่ยังไม่ approve -->
              <td class="text-right">
                <v-btn v-if="!user.approve" small color="primary" @click="approveUser(user)">อนุมัติ</v-btn>
              </td>
            </tr>
          </tbody>
        </v-simple-table>
      </div>
    </v-card>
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
      users: []
    }
  },
  created() {
    if (this.token) this.getUsers()
  },
  // รอฟัง event จาก ShopLogin.vue
  mounted() {
    EventBus.$on('loginSuccess', this.loginSuccess)
  },
  beforeDestroy() {
    EventBus.$off('loginSuccess', this.loginSuccess)
  },
  methods: {
    loginSuccess() {
      this.token = this.$cookies.get('token')
      this.getUsers()
    },
    // GET: ดึงสมาชิกทั้งหมด
    async getUsers() {
      try {
        const { data } = await this.axios.get('http://localhost:3000/api/v1/users', {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.users = data.data
      } catch (error) {
        this.showError(error)
      }
    },
    // PUT: อนุมัติสมาชิก ถามก่อน เสร็จแล้วดึงรายชื่อใหม่
    async approveUser(user) {
      if (!confirm('อนุมัติ ' + user.email + ' ?')) return
      try {
        await this.axios.put('http://localhost:3000/api/v1/users/' + user._id + '/approve', {}, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        this.getUsers()
      } catch (error) {
        this.showError(error)
      }
    },
    showError(error) {
      alert(error.response?.data?.message || error.message)
      // 401 = token หมดอายุ ลบทิ้งแล้วฟอร์ม login จะขึ้นมาเอง
      if (error.response?.status === 401) {
        this.$cookies.remove('token')
        this.token = null
      }
    }
  }
}
</script>
