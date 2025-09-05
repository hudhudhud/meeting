<template>
  <div class="problem-detail-box">
    <div class="problem-detail-roomName">{{ roomName }}</div>
    <van-form>
      <van-field
        :value="problemTypeText"
        name="problemType"
        label="问题类别"
        input-align="right"
        readonly
      />
      <div class="description">
        <span>问题描述</span>
      </div>
      <van-field
        v-model="problemInfo.problemDesc"
        placeholder="请详细描述问题内容..."
        type="textarea"
        input-align="left"
      />
      <!-- <van-uploader v-model="fileList" multiple /> -->
      <van-field name="uploader">
        <template #input>
          <van-uploader
            v-model="fileList"
            :show-upload="false"
            :deletable="false"
          />
        </template>
      </van-field>
    </van-form>
    <div v-if="isAdmin" class="foot" style="padding: 16px;">
      <van-button type="primary" @click="handleCloseProblem">关闭问题1</van-button>
      <van-button :disabled="problemInfo.problemProgress==='PROCESSING'" type="info" @click="handleProblem">受理</van-button>
    </div>
    <van-dialog v-model="showDialog" title="解决方案" show-cancel-button @confirm="closeProblem()">
      <van-field
        v-model="solution"
        rows="1"
        autosize
        type="textarea"
        placeholder="请输入解决方案"
        style="margin-bottom:15px"
      />
    </van-dialog>
  </div>
</template>

<script>
import { getProblemInfoById, problemsProgress, closeProblem } from '@/api/meetingroom'
export default {
  name: 'ProblemDetail',
  props: {
    roomId: {
      type: Number,
      default: 0,
      required: true
    },
    isAdmin: {
      type: Boolean,
      default: false,
      required: true
    },
    problemId: {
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
      problemInfo: {
        problemType: '',
        problemDesc: '',
        picIds: []
      },
      typeList: [{ id: 'EQUIPMENT', text: '设备问题' }, { id: 'OTHER', text: '其他' }],
      problemTypeText: '',
      fileList: [],
      showDialog: false,
      solution: ''
    }
  },
  watch: {
    problemId: {
      handler: function(value) {
        this.getProblemInfoById()
      },
      deeper: true
    }
  },
  created() {
    this.getProblemInfoById()
    this.addEventListener()
  },
  destroyed() {
    this.removeEventListener()
  },
  methods: {
    getProblemInfoById() {
      getProblemInfoById(this.problemId).then(res => {
        console.log(res.data)
        this.problemInfo = res.data
        this.problemTypeText = this.typeList.find(item => item.id === this.problemInfo.problemType).text
        this.fileList = this.problemInfo.picIdUrls === null ? [] : this.problemInfo.picIdUrls
        console.log(this.fileList)
      })
    },
    // 受理
    handleProblem() {
      this.problemsProgress('PROCESSING')
    },
    // 关闭问题
    handleCloseProblem() {
      this.showDialog = true
    },
    // 关闭api
    closeProblem() {
      this.submitForm = JSON.parse(JSON.stringify(this.problemInfo))
      this.submitForm.solution = this.solution
      this.submitForm.problemProgress = 'COMPLETED'
      console.log(this.submitForm)
      closeProblem(this.submitForm).then(res => {
        this.$toast({
          message: '关闭问题成功',
          type: 'success',
          duration: 2 * 1000
        })
      })
      this.back()
    },
    // 受理api
    problemsProgress(roomProblemProgress) {
      problemsProgress(this.problemId, '"' + roomProblemProgress + '"').then(res => {
        this.$toast({
          message: (roomProblemProgress === '"PROCESSING"' ? '受理' : '关闭') + '问题成功',
          type: 'success',
          duration: 2 * 1000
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
.problem-detail-roomName{
    margin-left: 16px;
    width: 359px;
    height: 48px;
    font-size: 16px;
    font-weight: 500;
    color: #333333;
    line-height: 48px;
}
.specialButton{
    font-weight: bold;
    background-color: #1677FF;
    width: 100%;
    height: 40px;
    border-radius: 4px;
}
</style>
<style lang="scss" scoped>
.problem-detail-box{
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
    .van-field__control--right{
        color: #666666;
    }
    .van-field--min-height .van-field__control{
        min-height: 80px;
    }
}
.foot{
  .van-button:first-child{
    font-weight: bold;
    background-color: #E7F1FF;
    color: #0179FF;
    width: 46%;
    margin: 0 2%;
    border:none;
    height: 40px;
    border-radius: 4px;
  }
  .van-button{
    font-weight: bold;
    background-color: #1677FF;
    width: 46%;
    margin: 0 2%;
    height: 40px;
    border-radius: 4px;
  }
}
</style>
