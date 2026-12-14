<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="5">
        <v-card>
          <v-img src="https://cdn.vuetifyjs.com/images/cards/docks.jpg" height="160"></v-img>

          <div class="text-center" style="margin-top: -60px">
            <v-avatar size="120" style="border: 4px solid white">
              <v-img src="../assets/profile.jpg"></v-img>
            </v-avatar>
          </div>

          <v-card-title class="justify-center">ธนชาติ ชาติมนตรี</v-card-title>
          <v-card-text>
            <div class="grey--text text-center">ชื่อเล่น: โอ๊ต</div>

            <div class="text-center mt-2">
              <v-btn small outlined href="https://github.com/9OAT0" target="_blank">
                <v-icon left>mdi-github</v-icon>
                GitHub
              </v-btn>
            </div>

            <div class="my-4 text-subtitle-1">
              <v-icon class="mr-1">mdi-school</v-icon>
              มหาวิทยาลัยพะเยา : วิศวกรรมซอฟต์แวร์
            </div>
            <div>สวัสดีครับ ผมโอ๊ต จบวิศวกรรมซอฟต์แวร์จากมหาวิทยาลัยพะเยา ตอนนี้กำลังเรียนรู้การทำเว็บด้วย Vue และ
              Node.js</div>
          </v-card-text>

          <!-- <v-divider class="mx-4"></v-divider> -->

          <v-card-title>
            <v-icon class="mr-2">mdi-code-tags</v-icon>
            ทักษะ
          </v-card-title>
          <v-card-text>
            <v-chip color="teal" dark class="mr-2 mb-2">Vue</v-chip>
            <v-chip color="teal" dark class="mr-2 mb-2">Node.js</v-chip>
            <v-chip color="teal" dark class="mr-2 mb-2">Express</v-chip>
            <v-chip color="teal" dark class="mr-2 mb-2">MongoDB</v-chip>
            <v-chip color="teal" dark class="mr-2 mb-2">Git</v-chip>
          </v-card-text>

          <v-card-title>
            <v-icon class="mr-2">mdi-gamepad-variant</v-icon>
            งานอดิเรก
          </v-card-title>
          <v-card-text>
            <v-chip class="mr-2 mb-2">เล่นเกม</v-chip>
            <v-chip class="mr-2 mb-2">ต่อกันดั้ม</v-chip>
          </v-card-text>
        </v-card>
      </v-col>


      <v-col cols="12" md="5">
        <v-card class="mb-4">
          <v-card-title>
            <v-icon color="success" class="mr-2">mdi-heart</v-icon>
            สิ่งที่ชอบ
          </v-card-title>
          <v-card-text>
            <v-chip color="success" class="mr-2 mb-2">ไฟจราจรสีเขียว</v-chip>
            <v-chip color="success" class="mr-2 mb-2">เทคโนโลยีใหม่ๆ</v-chip>
          </v-card-text>
        </v-card>

        <v-card class="mb-4">
          <v-card-title>
            <v-icon color="error" class="mr-2">mdi-heart-broken</v-icon>
            สิ่งที่ไม่ชอบ
          </v-card-title>
          <v-card-text>
            <v-chip color="error" class="mr-2 mb-2">รถติด</v-chip>
            <v-chip color="error" class="mr-2 mb-2">เสียงดัง</v-chip>
          </v-card-text>
        </v-card>

        <v-card class="mb-4">
          <v-card-title>
            <v-icon color="primary" class="mr-2">mdi-arm-flex</v-icon>
            จุดแข็ง
          </v-card-title>
          <v-card-text>
            <v-chip color="primary" class="mr-2 mb-2">ทำงานเป็นทีม</v-chip>
            <v-chip color="primary" class="mr-2 mb-2">ใจเย็น</v-chip>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-title>
            <v-icon class="mr-2">mdi-soccer</v-icon>
            ทีมกีฬาที่ชอบ
          </v-card-title>
          <v-card-text>
            <v-chip color="yellow" class="mr-2 mb-2">Borussia Dortmund</v-chip>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
