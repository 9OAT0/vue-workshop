<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="5">
        <v-card>
          <v-card-title>ตัดเกรด</v-card-title>
          <v-card-text>
            <!-- ช่องกรอกคะแนน -->
            <v-text-field v-model="score" label="คะแนน (0 - 100)"></v-text-field>
            <v-btn color="primary" @click="checkGrade">ดูเกรด</v-btn>

            <!-- แจ้งเตือน: แสดงเมื่อ error มีข้อความ -->
            <v-alert v-if="error" type="error" class="mt-4">{{ error }}</v-alert>

            <!-- ผลลัพธ์: แสดงเมื่อ grade มีค่า -->
            <div v-if="grade" class="mt-4 text-h4">เกรด: {{ grade }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      score: '', // ค่าจาก textfield (เป็นข้อความ ไม่ใช่ตัวเลข)
      grade: '',
      error: ''
    }
  },
  methods: {
    checkGrade() {
      // ล้างผลของรอบก่อน
      this.grade = ''
      this.error = ''

      // TODO 1: ถ้าไม่ได้กรอก หรือกรอกตัวอักษร -> ใส่ข้อความใน this.error แล้ว return
      if (!this.score || isNaN(this.score)) {
        return this.error = 'pls enter number'
      }

      // TODO 2: ถ้าน้อยกว่า 0 หรือมากกว่า 100 -> ใส่ข้อความใน this.error แล้ว return
      if (this.score < 0) {
        // alert("value must be more than 0")
        return this.error("value must be more than 0")
      }

      // TODO 3: ใช้ if / else if ใส่เกรดใน this.grade
      // A 80-100, B 70-79, C 60-69, D 50-59, F 0-49

      if (this.score >= 80) {
        return this.grade = "A"
      }
      else if (this.score >= 70) {
        return this.grade = "B"
      }
      else if (this.score >= 60) {
        return this.grade = "C"
      }
      else if (this.score >= 50) {
        return this.grade = "D"
      } else {
        return this.grade = "F"
      }
    }
  }
}
</script>
