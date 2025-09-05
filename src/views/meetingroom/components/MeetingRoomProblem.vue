<template>
  <div class="meetingroom-problem-box">
    <div class="meetingroom-problem-roomName">{{ roomName }}</div>
    <van-form>
      <van-field
        readonly
        clickable
        name="picker"
        :value="problemTypeText"
        label="问题类别"
        placeholder="请选择问题类别"
        @click="showPicker = true"
      />
      <van-popup v-model="showPicker" position="bottom">
        <van-picker
          show-toolbar
          :columns="typeList"
          @confirm="onConfirm"
          @cancel="showPicker = false"
        />
      </van-popup>
      <div class="description">
        <span>问题描述</span>
      </div>
      <van-field
        v-model="questionInfo.problemDesc"
        placeholder="请详细描述问题内容..."
        type="textarea"
        input-align="left"
      />
      <!-- <van-uploader v-model="fileList" multiple /> -->
      <van-field name="uploader">
        <template #input>
          <van-uploader
            v-model="fileList"
            :before-read="beforeAvatarUpload"
            :after-read="uploadFile"
            :before-delete="beforeDelete"
          />
        </template>
      </van-field>
    </van-form>
    <div class="foot-bottom-fix">
      <div class="foot">
        <van-button type="info" @click="handleSubmit">提交</van-button>
      </div>
      <!-- <van-button round block type="info" native-type="submit">提交</van-button> -->
    </div>
  </div>
</template>

<script>
import { uploadFile, deletePhotos } from '@/api/file'
import { saveProblems } from '@/api/meetingroom'
export default {
  name: 'MeetingRoomProblem',
  props: {
    roomId: {
      type: Number,
      default: 0,
      required: true
    },
    roomName: {
      type: String,
      default: '',
      required: true
    }
  },
  data() {
    return {
      questionInfo: {
        problemType: '',
        problemDesc: '',
        picIds: []
      },
      typeList: [{ id: 'EQUIPMENT', text: '设备问题' }, { id: 'OTHER', text: '其他' }],
      problemTypeText: '',
      showPicker: false,
      fileList: []
    }
  },
  created() {
    this.addEventListener()
  },
  destroyed() {
    this.removeEventListener()
  },
  methods: {
    onConfirm(value, index) {
      this.questionInfo.problemType = value.id
      this.problemTypeText = value.text
      this.showPicker = false
    },
    beforeAvatarUpload(file) {
      //   const isJPG = (file.type === 'image/jpeg' || file.type === 'image/bmp' || file.type === 'image/gif' ||
      //   file.type === 'image/psd' || file.type === 'image/jpg' || file.type === 'image/tiff' ||
      //   file.type === 'image/tga' || file.type === 'image/eps' || file.type === 'image/png')
      const isJPG = file.type.indexOf('image') !== -1
      if (!isJPG) {
        this.$toast({
          message: '请选择 png、jpg、jpeg、bmp、gif、psd、tiff、tga、eps 格式!',
          type: 'error',
          duration: 2 * 1000
        })
      }
      return isJPG
    },
    uploadFile(file) {
      var form = new FormData()
      form.append('file', file.file)
      form.append('fileSource', 'ROOM_PROBLEM')
      var index = this.fileList.length - 1
      this.fileList[index].status = 'uploading'
      uploadFile(form).then(res => {
        if (res.resultCode === 200) {
          this.fileList[index].id = res.data.id
          this.fileList[index].status = 'failed'
          if (res.data.state === 'UPLOAD_SUCCESS') {
            this.fileList[index].status = 'done'
            this.questionInfo.picIds.push(res.data.id)
          }
        }
      })
    },
    beforeDelete(file) {
      deletePhotos(file.id).then(res => {
        const index = this.questionInfo.picIds.indexOf(file.id)
        this.questionInfo.picIds.splice(index, 1)
        for (let i = 0; i < this.fileList.length; i++) {
          if (this.fileList[i].id === file.id) {
            this.fileList.splice(i, 1)
            break
          }
        }
        this.$toast({
          message: '图片删除成功',
          type: 'success',
          duration: 2 * 1000
        })
        return true
      })
    },
    handleSubmit() {
      if (this.questionInfo.problemType === null || this.questionInfo.problemType === '') {
        this.$toast({
          message: '请选择问题类别！',
          duration: 3 * 1000
        })
        return
      } else if (this.questionInfo.problemDesc === null || this.questionInfo.problemDesc === '') {
        this.$toast({
          message: '请填写问题描述！',
          duration: 3 * 1000
        })
        return
      }
      const myData = {
        problemType: this.questionInfo.problemType,
        problemDesc: this.questionInfo.problemDesc,
        roomId: this.roomId,
        picIds: this.questionInfo.picIds
      }
      saveProblems(myData).then(res => {
        this.$toast({
          message: '提交会议室反馈单成功',
          type: 'success',
          duration: 3 * 1000
        })
        this.back()
      })
    },
    back() {
      this.$emit('closeMeetingRoomProblem')
    },
    addEventListener() {
      history.pushState(null, null, document.URL)
      window.addEventListener('popstate', this.back, false)
    },
    removeEventListener() {
      window.removeEventListener('popstate', this.back, false)
    }
  }
}
</script>

<style scoped>
.description{
    height: 40px;
    line-height: 53px;
    margin-left: 16px;
    font-size: 14px;
    font-weight: 400;
    color: #333333;
}
.meetingroom-problem-roomName{
    margin-left: 16px;
    width: 359px;
    height: 48px;
    font-size: 16px;
    font-weight: 500;
    color: #333333;
    line-height: 48px;
}
</style>
<style lang="scss">
.meetingroom-problem-box{
    .van-field__label{
      width:107px;
      font-weight: 400;
      color: #333333;
      line-height: 48px;
      font-size: 14px;
    }
    .van-cell{
        padding: 0 16px;
    }
    .van-field__value{
        margin: 10px 0 0 0;
    }
    .van-field__control{
      font-size: 14px;
      font-weight: 400;
      color: #999999;
    }
    .van-field--min-height .van-field__control{
        min-height: 80px;
    }
}
.meetingroom-problem-foot{
  .van-button{
    font-weight: bold;
    background-color: #1677FF;
    width: 100%;
    height: 40px;
    border-radius: 4px;
  }
}
</style>
