<template>
  <div>
    <!-- name ได้มาจาก component แม่ เช่น <testprops :name="name" /> -->
    <h3>props: {{ name }}</h3>
    <v-btn color="success" @click="callMain()">call main</v-btn>
  </div>
</template>

<script>
import { EventBus } from '@/EventBus'

export default {
  props: ['name'],
  methods: {
    callMain() {
      // ส่ง event ออกไป ใครที่ $on('CallAlertMain') ไว้จะทำงาน
      EventBus.$emit('CallAlertMain')
    }
  }
}
</script>
