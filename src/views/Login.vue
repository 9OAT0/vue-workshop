<template>
  <v-container>
    <h1>Hello World</h1>
    <h2>{{ name }}</h2>

    <!-- props: ส่งค่า name ให้ component ลูก -->
    <testprops :name="name" />

    <div class="my-4">
      <v-btn color="success" class="mr-2" @click="callAlert()">alert</v-btn>
      <!-- กดแล้วสลับ true/false -> v-if ซ่อน/แสดงการ์ด -->
      <v-btn color="success" @click="show = !show">switch</v-btn>
    </div>

    <div v-if="show">
      <carding />
    </div>

    <!-- v-for: วนแสดงการ์ดตามจำนวนใน items -->
    <v-row>
      <v-col cols="3" v-for="(item, index) in items" :key="index">
        <v-card>
          <v-img :src="item.imglink" height="200"></v-img>
          <v-card-title class="primary--text">{{ item.message }}</v-card-title>
          <v-card-actions>
            <v-btn color="success" @click="callAlertParam(item.message)">alert</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- v-model: ค่าในช่องกรอกกับ value1 เปลี่ยนตามกันทันที -->
    <v-row>
      <v-col cols="12">
        <h3>{{ value1 }}</h3>
        <v-text-field v-model="value1" label="กรอกข้อความ"></v-text-field>
        <v-btn color="success" class="mr-2" @click="setLocalStorage()">set</v-btn>
        <v-btn color="error" @click="removeLocalStorage()">remove</v-btn>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import carding from '../components/Carding.vue'
import testprops from '../components/TestProps.vue'
import { EventBus } from '@/EventBus'

export default {
  components: {
    carding,
    testprops
  },
  data() {
    return {
      name: 'Vue Workshop',
      show: false,
      value1: '',
      items: [
        { message: 'Foo', imglink: 'https://cdn.vuetifyjs.com/images/cards/sunshine.jpg' },
        { message: 'Bar', imglink: 'https://cdn.vuetifyjs.com/images/cards/house.jpg' },
        { message: 'Foo', imglink: 'https://cdn.vuetifyjs.com/images/cards/road.jpg' },
        { message: 'Bar', imglink: 'https://cdn.vuetifyjs.com/images/cards/plane.jpg' }
      ]
    }
  },
  mounted() {
    // รอฟัง event จาก TestProps.vue
    EventBus.$on('CallAlertMain', this.callAlert)
  },
  beforeDestroy() {
    // ออกจากหน้าแล้วเลิกฟัง ไม่งั้นกลับมาหน้านี้อีกจะ alert ซ้ำหลายรอบ
    EventBus.$off('CallAlertMain', this.callAlert)
  },
  methods: {
    callAlert() {
      alert('สวัสดีชาวโลก')
    },
    callAlertParam(item) {
      alert(item)
    },
    setLocalStorage() {
      // Local Storage: อยู่ไปจนกว่าจะลบเอง
      localStorage.setItem('User', this.value1)
      // Cookie: หมดอายุเองตามเวลาที่กำหนด (60 วินาที)
      this.$cookies.set('User', this.value1, '60s')
    },
    removeLocalStorage() {
      localStorage.removeItem('User')
      this.$cookies.remove('User')
    }
  }
}
</script>
