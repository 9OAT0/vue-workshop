<template>
  <v-container>
    <v-row justify="center">
      <!-- ฝั่งซ้าย: การ์ดแนะนำตัว -->
      <v-col cols="12" md="5">
        <v-card>
          <!-- ภาพปก -->
          <v-img src="https://cdn.vuetifyjs.com/images/cards/docks.jpg" height="160"></v-img>

          <!-- รูปโปรไฟล์วงกลม เกยขึ้นไปบนภาพปกครึ่งหนึ่ง (-60px = ครึ่งของ 120) -->
          <div class="text-center" style="margin-top: -60px">
            <v-avatar size="120" style="border: 4px solid white">
              <v-img src="../assets/profile.jpg"></v-img>
            </v-avatar>
          </div>

          <v-card-title class="justify-center">ธนชาติ ชาติมนตรี</v-card-title>
          <v-card-text>
            <div class="grey--text text-center">ชื่อเล่น: โอ๊ต</div>
            <div class="my-4 text-subtitle-1">มหาวิทยาลัยพะเยา : วิศวกรรมซอฟต์แวร์</div>
            <div>สวัสดีครับ ผมโอ๊ต จบวิศวกรรมซอฟต์แวร์จากมหาวิทยาลัยพะเยา ตอนนี้กำลังเรียนรู้การทำเว็บด้วย Vue และ
              Node.js</div>
          </v-card-text>

          <v-divider class="mx-4"></v-divider>

          <v-card-title>งานอดิเรก</v-card-title>
          <v-card-text>
            <v-chip class="mr-2 mb-2">เล่นเกม</v-chip>
            <v-chip class="mr-2 mb-2">ต่อกันดั้ม</v-chip>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- ฝั่งขวา: รายละเอียดแต่ละหัวข้อ -->
      <v-col cols="12" md="5">
        <v-card class="mb-4">
          <v-card-title>สิ่งที่ชอบ</v-card-title>
          <v-card-text>
            <v-chip color="success" class="mr-2 mb-2">ภูเขา</v-chip>
            <v-chip color="success" class="mr-2 mb-2">เทคโนโลยีใหม่ๆ</v-chip>
          </v-card-text>
        </v-card>

        <v-card class="mb-4">
          <v-card-title>สิ่งที่ไม่ชอบ</v-card-title>
          <v-card-text>
            <v-chip color="error" class="mr-2 mb-2">รถติด</v-chip>
            <v-chip color="error" class="mr-2 mb-2">เสียงดัง</v-chip>
          </v-card-text>
        </v-card>

        <v-card class="mb-4">
          <v-card-title>จุดแข็ง</v-card-title>
          <v-card-text>
            <v-chip color="primary" class="mr-2 mb-2">ทำงานเป็นทีม</v-chip>
            <v-chip color="primary" class="mr-2 mb-2">ใจเย็น</v-chip>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-title>ทีมกีฬาที่ชอบ</v-card-title>
          <v-card-text>
            <v-chip class="mr-2 mb-2">Borussia Dortmund</v-chip>
            <!-- <div>ชอบเพราะเล่นบอลแบบที่เป็นฟุตบอลจริงๆ</div> -->
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
