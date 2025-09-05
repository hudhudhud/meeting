<template>
  <div class="view-container meeting-detail-view">
    <div ref="detailHeader" class="detail-header">
      <MeetingRoomDetailHeader
        :title="title"
        :location="location"
        :tags="tags"
        :equipments="equipments"
        :capacity-value="capacityValue"
      />
    </div>
    <div v-if="showType==='info'" class="info-panel">
      <div class="manager-info">
        <van-cell title="电话号" size="normal">
          <template #icon>
            <span style="margin-right:5px;"><svg-icon icon-class="telephone" /></span>
          </template>
          <template v-slot:default>
            <a :href="'tel:'+tel" style="color: #5757ff;">{{ tel }}</a>
          </template>
        </van-cell>
        <van-cell title="管理员" :value="managerInfo.username" size="normal">
          <template #icon>
            <span style="margin-right:5px;"><svg-icon icon-class="manager" /></span>
          </template>
        </van-cell>
        <van-cell title="手机" size="normal">
          <template #icon>
            <span style="margin-right:5px;"><svg-icon icon-class="manager-tel" /></span>
          </template>
          <template v-slot:default>
            <a :href="'tel:'+managerInfo.phone" style="color: #5757ff;">{{ managerInfo.phone }}</a>
          </template>
        </van-cell>
      </div>
      <div class="meeting-equipment">
        <van-cell size="normal">
          <template #title>
            <div class="clearfix">
              <svg-icon icon-class="meetingeqpmt" class="equipment-title-icon" style="height:23px" />
              <div class="equipment-title">会议室设备</div>
            </div>
          </template>
          <template v-slot:label>
            <div>
              <div v-for="(item,index) in equipments" :key="index" class="tag-show">
                <!-- <img :src="mapEqpmtImgs(item)" class="tag-img"> -->
                <svg-icon :icon-class="mapEqpmtImgs(item)" />
                <span class="tag-title">{{ item.name }}</span>
              </div>
            </div>
          </template>
        </van-cell>
      </div>
      <div v-if="documents&&documents.length > 0" class="meeting-doc">
        <van-cell-group>
          <template #title>
            <div class="clearfix">
              <!-- <img src="@/assets/images/meetingdoc.png" class="doc-title-icon" width="20px" height="20px"> -->
              <svg-icon icon-class="meetingdoc" class="doc-title-icon" style="height:23px" />
              <div class="doc-title">会议室文件</div></div>
          </template>
          <van-cell v-for="(item,index) in documents" :key="index" :title="(index+1) +'.'+item.originName" size="mini" title-class="doc-list-title" value-class="doc-list-value">
            <template>
              <van-button plain type="info" size="normal" @click="handleDownload(index)">下载</van-button><van-button plain type="info" size="normal" :disabled="!isAllowedFileType(item.originName)" @click="handlePreview(item.id)">预览</van-button>
            </template>
          </van-cell>
        </van-cell-group>
      </div>
      <div class="meeting-problem">
        <van-cell-group>
          <template #title>
            <div class="clearfix">
              <!-- <img src="@/assets/images/meetingdoc.png" class="doc-title-icon" width="20px" height="20px"> -->
              <svg-icon icon-class="meetingQuest" class="doc-title-icon" style="height:23px" />
              <div class="doc-title">会议室问题反馈({{ roomProblemList.length }})</div>
              <van-button type="info" @click="handleAddProblem">我要反馈</van-button>
            </div>
          </template>
          <van-cell v-for="(problem,index) in roomProblemList" :key="index">
            <template>
              <span class="link-type" style="color:#333333;font-size: 14px;" @click="handleDetail(problem.id)">【{{ typeList.find(item=>item.id===problem.problemType).name }}】{{ problem.problemDesc }}</span>
              <div class="clearfix" style="padding:10px 0 0 10px;">
                <div style="float:left;font-size:12px;" :style="{'width':isAdmin ?'calc(100% - 130px)':'100%'}">
                  <span :style="'color:'+(problemProgress.find(item=>item.id===problem.problemProgress).color)+';'">
                    {{ problemProgress.find(item=>item.id===problem.problemProgress).name }}
                  </span>
                  <span style="color:#999;margin-left:10px;display:inline-block;">{{ problem.sponserName }}</span>
                  <span style="color:#999;margin-left:5px;display:inline-block;">{{ dateFormat('YYYY-mm-dd',problem.createdTime) }}</span>
                </div>
                <div v-if="isAdmin" style="float:right;width:120px;margin-right:10px; font-size:14px;color:#8590A6;text-align: right;">
                  <span v-if="problem.problemProgress === 'UNTREATED'" class="link-type" style="color:gray;" @click="handleProblem(problem.id)"><svg-icon icon-class="edit" />&nbsp;&nbsp;受理</span>
                  <span class="link-type" style="color:gray;margin-left:26px;" @click="handleCloseProblem(index)"><svg-icon icon-class="close" />&nbsp;&nbsp;关闭</span>
                </div>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
      </div>
    </div>
    <div v-else-if="showType==='reserve'" class="reserve-panel">
      <MeetingRoomReserve
        v-if="showType==='reserve'"
        :room-id="Number(roomId)"
        :room-name="title"
        :advance-bookable-days="advanceBookableDays"
        :selected-date="selectedDate"
        @addEventListener="addEventListener"
        @removeEventListener="removeEventListener"
        @close="close"
      />
    </div>
    <van-dialog
      v-model="showFileFrm"
      :show-cancel-button="true"
      :show-confirm-button="false"
      :cancel-button-text="'关闭'"
      class="room-file-dialog"
    >
      <iframe id="roomfilefrm" :src="filesrc" height="100%" width="100%" />
    </van-dialog>
    <MyLoading v-model="showLoading" @click="handleLoadinClick" />
    <van-popup
      v-model="showPopup"
      :overlay="false"
      :class="transitionClass"
      position="right"
      :style="{ height: '100%',width:'100%' }"
    >
      <MeetingRoomProblem
        v-if="showAddProblem"
        ref="MeetingRoomProblem"
        :room-id="Number(roomId)"
        :room-name="title"
        @closeMeetingRoomProblem="closePopupContent()"
      />
      <ProblemDetail
        v-if="showProblemDetail"
        ref="ProblemDetail"
        :room-id="Number(roomId)"
        :problem-id="problemId"
        :room-name="title"
        :is-admin="isAdmin"
        @closeMeetingRoomProblem="closePopupContent()"
      />
    </van-popup>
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
import MeetingRoomDetailHeader from './MeetingRoomDetailHeader'
import MeetingRoomReserve from './MeetingRoomReserve'
import { getRoomById, listRoomStorage, closeProblem } from '@/api/meetingroom'
import { mapEqpmtImgs, isAllowedFileType } from '@/utils/common'
import { previewFileUrl, downloadFileUrl } from '@/api/file'
import MeetingRoomProblem from './MeetingRoomProblem'
import ProblemDetail from './ProblemDetail'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import { problemsProgress } from '@/api/meetingroom'

export default {
  name: 'MeetingRoomDetail',
  components: { MeetingRoomDetailHeader, MeetingRoomReserve, MeetingRoomProblem, ProblemDetail },
  mixins: [FixIosSlide],
  props: {
    roomId: {
      type: Number,
      default: null
    },
    showTypeProp: {
      type: String,
      default: 'info'
    },
    equipmentObj: {
      type: Object,
      default() { return {} }
    },
    selectedDate: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      title: '',
      location: '',
      tags: [],
      equipments: [],
      managerInfo: {},
      documents: [],
      roomProblemList: [],
      showLoading: false,
      showType: '', // 'info','reserve'
      tel: '',
      equipmentImgs: {},
      headHeight: 62,
      timer: null,
      showFileFrm: false,
      filesrc: '',
      capacityValue: '',
      showAddProblem: false,
      showProblemDetail: false,
      problemId: '',
      showPopup: false,
      typeList: [{ id: 'EQUIPMENT', name: '设备问题' }, { id: 'OTHER', name: '其他' }],
      problemProgress: [{ id: 'UNTREATED', name: '未处理', color: '#FE7606' },
        { id: 'PROCESSING', name: '处理中', color: '#1677FF' },
        { id: 'COMPLETED', name: '已完成', color: '#1677FF' }],
      isAdmin: false,
      showDialog: false,
      closeProblemIndex: null,
      solution: '',
      advanceBookableDays: 30
    }
  },
  watch: {
    roomId(val) {
      if (val) {
        this.afterMounted()
      }
    },
    showTypeProp(val) {
      this.showType = val
    }
  },
  created() {
    if (this.$route.query.roomId) {
      this.roomId = Number(this.$route.query.roomId)
    }
    this.listRoomCapacitys()
  },
  mounted() {
    console.log('meetingRoomDetail')
    // console.log(this.selectedDate)
    this.afterMounted()
    this.addEventListener()
  },
  destroyed() {
    this.removeEventListener()
    if (this.timer) {
      window.clearInterval(this.timer)
    }
  },
  methods: {
    afterMounted() {
      // console.log('afterMounted')
      if (!this.roomId) {
        this.$toast.fail({
          overlay: true,
          duration: 3 * 1000,
          message: '会议室id不能为空',
          onClose: () => {
            this.$emit('close')
          }
        })
        return
      }
      this.showType = this.showTypeProp
      this.initMeetingRoomDetail()
    },
    initMeetingRoomDetail() {
      this.showLoading = true
      //   const _th = this
      getRoomById(this.roomId).then(res => {
        if (res.data) {
          this.title = res.data.name
          this.advanceBookableDays = res.data.advanceBookableDays
          this.location = res.data.areaName
          this.tags = this.convertEquipmentsToTags(res.data)
          this.capacityValue = this.getCapacityValue(res.data.capacity)
          this.equipments = this.convertEquipmentsToEquipments(res.data)
          // console.log(this.tags)
          this.managerInfo = res.data.admin || {}
          this.isAdmin = res.data.adminId === this.$store.getters.id
          console.log(res.data.files)
          this.documents = res.data.files
          this.roomProblemList = res.data.roomProblemList
          this.tel = res.data.roomTelephone
        }
        this.showLoading = false
      }).catch(error => {
        console.log(error)
        this.showLoading = false
        this.$emit('close')
      })
    },
    listRoomCapacitys() {
      listRoomStorage().then(res => {
        if (res.data && res.data.length > 0) {
          this.capacityOptions = res.data
        }
      })
    },
    getCapacityValue(capacityid) {
      const capacityOption = this.capacityOptions.find(e => {
        return e.id === capacityid
      })
      return capacityOption ? capacityOption.value : ''
    },
    handlePreview(id) {
      this.filesrc = ''
      // console.log(this.documents[index])
      previewFileUrl(id).then(res => {
        const fileState = res.data.fileState
        console.log(fileState)

        if (fileState === 'CONVERT_SUCCESS') {
          // const ptoken = res.data.previewToken
          this.filesrc = res.data.previewWebUrl
          this.showFileFrm = true
        } else if (fileState === 'UN_SUPPORT_CONVERT') {
          this.$toast('文件无法预览')
        } else if (fileState === 'UPLOAD_FAILED' || fileState === 'CONVERT_FAILED') {
          this.$toast('文件异常')
        } else {
          this.$toast('尝试转换中，请稍后重试')
        }
      })
    },
    handleDownload(index) {
      console.log(this.documents[index])
      downloadFileUrl(this.documents[index].id).then(res => {
        if (res.msg) {
          const a = document.createElement('a')
          a.href = res.msg
          a.download = (new URL(res.msg)).pathname.split('/').pop()
          a.click()
        }
      })
    },
    handleLoadinClick(e) {
      console.log(e)
    },
    convertEquipmentsToTags(roomInfo) {
      // const roomEquipments = roomInfo.roomEquipments
      // const wisdomScreens = roomInfo.wisdomScreens
      const capacity = roomInfo.capacity
      const tagNames = []
      // if (roomEquipments) {
      //   for (let j = 0; j < roomEquipments.length; j++) {
      //     tagNames.push(this.equipmentObj[roomEquipments[j].equipmentType])
      //   }
      // }
      // if (wisdomScreens && wisdomScreens.length > 0) {
      //   tagNames.push(`云屏(${wisdomScreens.length})`)
      // }
      if (capacity) {
        tagNames.push(`(规模${capacity}人)`)
      }
      return tagNames
    },
    convertEquipmentsToEquipments(roomInfo) {
      const roomEquipments = roomInfo.roomEquipments
      // const wisdomScreens = roomInfo.wisdomScreens
      const equipmentNames = []
      if (roomEquipments) {
        for (let j = 0; j < roomEquipments.length; j++) {
          equipmentNames.push({ id: roomEquipments[j].id, name: this.equipmentObj[roomEquipments[j].equipmentType], status: 'normal' })
        }
      }
      // if (wisdomScreens && wisdomScreens.length > 0) {
      // for (let j = 0; j < wisdomScreens.length; j++) {
      //   equipmentNames.push({ id: wisdomScreens[j].serialNumber, name: `云屏`, status: wisdomScreens[j].sleeping ? 'sleeping' : 'normal' })
      // }
      // equipmentNames.push({ id: wisdomScreens[0].serialNumber, name: `云屏`, status: 'normal' })
      // }
      return equipmentNames
    },
    mapEqpmtImgs(item) {
      return mapEqpmtImgs(item)
    },
    back() {
      this.$emit('close')
    },
    addEventListener() {
      history.pushState(null, null, document.URL)
      window.addEventListener('popstate', this.back, false)
    },
    removeEventListener() {
      window.removeEventListener('popstate', this.back, false)
    },
    isAllowedFileType(fileName) {
      return isAllowedFileType(fileName)
    },
    handleAddProblem() {
      this.removeEventListener()
      this.showPopup = true
      this.showAddProblem = true
    },
    handleDetail(problemId) {
      this.removeEventListener()
      this.showPopup = true
      this.problemId = problemId
      this.showProblemDetail = true
    },
    closePopupContent() {
      if (this.isIos) {
        if (this.ismoving) {
          this.transitionClass['iso-no-transition'] = true
        } else {
          this.transitionClass['iso-no-transition'] = false
        }
      }
      this.addEventListener()
      this.showPopup = false
      setTimeout(() => {
        this.showAddProblem = false
        this.showProblemDetail = false
        this.initMeetingRoomDetail()
      }, 300)
    },
    // 受理
    handleProblem(problemId) {
      this.problemsProgress(problemId, '"PROCESSING"')
    },
    // 关闭
    handleCloseProblem(index) {
      this.closeProblemIndex = index
      this.showDialog = true
    },
    // 关闭api
    closeProblem() {
      this.submitForm = JSON.parse(JSON.stringify(this.roomProblemList[this.closeProblemIndex]))
      this.closeProblemIndex = null
      this.submitForm.solution = this.solution
      this.submitForm.problemProgress = 'COMPLETED'
      console.log(this.submitForm)
      closeProblem(this.submitForm).then(res => {
        this.$toast({
          message: '关闭问题成功',
          type: 'success',
          duration: 2 * 1000
        })
        this.initMeetingRoomDetail()
      })
    },
    problemsProgress(problemId, roomProblemProgress) {
      problemsProgress(problemId, roomProblemProgress).then(res => {
        this.$toast({
          message: (roomProblemProgress === '"PROCESSING"' ? '受理' : '关闭') + '问题成功',
          type: 'success',
          duration: 2 * 1000
        })
        this.initMeetingRoomDetail()
      })
    },
    dateFormat(fmt, date) {
      let ret = ''
      date = new Date(date.replace(/-/g, '/'))
      const weeks = ['日', '一', '二', '三', '四', '五', '六']
      const opt = {
        'Y+': date.getFullYear().toString(), // 年
        'm+': (date.getMonth() + 1).toString(), // 月
        'd+': date.getDate().toString(), // 日
        'H+': date.getHours().toString(), // 时
        'M+': date.getMinutes().toString(), // 分
        'S+': date.getSeconds().toString(), // 秒
        'w+': weeks[date.getDay()]
        // 有其他格式化字符需求可以继续添加，必须转化成字符串
      }
      for (const k in opt) {
        ret = new RegExp('(' + k + ')').exec(fmt)
        if (ret) {
          fmt = fmt.replace(
            ret[1],
            ret[1].length === 1 ? opt[k] : opt[k].padStart(ret[1].length, '0')
          )
        }
      }
      return fmt
    },
    close(needRefresh) {
      this.$emit('close', needRefresh)
    }
  }
}
</script>
<style lang="scss" scoped>
@import '@/styles/variables.scss';
.meeting-detail-view{
  display: -webkit-box;
  display: -webkit-flex;
  display: -ms-flexbox;
  display: flex;
  flex-direction: column
}
.detail-header{
  -webkit-flex: 0;        /* Chrome */
  -ms-flex: 0;             /* IE 10 */
  flex: 0;                /* NEW, Spec - Opera 12.1, Firefox 20+ */
  -webkit-box-flex: 0;     /* OLD - iOS 6-, Safari 3.1-6 */
  -moz-box-flex: 0;
}
.info-panel{
  -webkit-flex: auto;        /* Chrome */
  -ms-flex: auto;             /* IE 10 */
  flex: auto;                /* NEW, Spec - Opera 12.1, Firefox 20+ */
  -webkit-box-flex: 1;     /* OLD - iOS 6-, Safari 3.1-6 */
  -moz-box-flex: auto;
  overflow: hidden;
  overflow-y: scroll;
  height: 0;
}
.reserve-panel{
    -webkit-flex: auto;        /* Chrome */
  -ms-flex: auto;             /* IE 10 */
  flex: auto;                /* NEW, Spec - Opera 12.1, Firefox 20+ */
  -webkit-box-flex: 1;     /* OLD - iOS 6-, Safari 3.1-6 */
  -moz-box-flex: auto;
  // padding-top:10px;
  height: 0;
  background:#fff;
  overflow: hidden;
}
.tag-show{
    float:left;
    text-align:center;
    position:relative;
    width:14%;
    margin:0 1%;
}
.tag-show .svg-icon{
    width:45px;
    height:45px;
    // float:left;
}
.tag-title{
    float:left;
    text-align:center;
    width:100%;
    display:block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}
.manager-info{
    padding-top:10px;
    background:#F6F6F6;
}
.meeting-equipment{
    padding-top:10px;
    background:#F6F6F6;
}
.equipment-title-icon,
.doc-title-icon
{
    float: left;
    height: 22px;
    font-size: 14px;
    margin-right: 4px;
}
.meeting-doc .van-cell-group__title,.meeting-problem .van-cell-group__title{
    color:#323233;
}
.equipment-title,.doc-title{
    float: left;
    line-height: 1.6em;
}
.meeting-problem{
  border-top: 10px solid #F6F6F6;
  background:white;
  .van-button{
    font-weight: 500;
    background-color: #fff;
    width: 72px;
    float:right;
    margin: 0 2%;
    height: 24px;
    border-radius: 14px;
    font-size: 14px;
    padding: 0;
    color:$list-button-color;
    border: none;
    font-family: PingFangSC-Medium, PingFang SC;
  }
}
.meeting-doc{
    padding-top:10px;
    background:#F6F6F6;
}
.meeting-doc div:first-child{
    background:white;
}
.doc-list-title{
    flex: 2;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color:#666666;
    font-size:14px;
}
.doc-list-value .van-button{
    margin-left:4px;
    height: 24px;
    float: right;
    padding: 0 8px;
}

.room-file-dialog{
  height: 100vh;
  width: 100vw;
  top: 50%;
  border-radius: 0;
}
.room-file-dialog ::v-deep .van-dialog__content{
  height: calc(100vh - 48px);
}
#roomfilefrm{
  border: none;
}
</style>
