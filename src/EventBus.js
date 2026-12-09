import Vue from 'vue'

// Event Bus: ตัวกลางให้ component ที่ไม่ได้เป็นพ่อลูกกันคุยกันได้
//   ส่ง:  EventBus.$emit('ชื่อ event', ข้อมูล)
//   รับ:  EventBus.$on('ชื่อ event', method ที่จะทำ)
export const EventBus = new Vue()
