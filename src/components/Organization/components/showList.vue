<!--
 * @Description:通过id获取并展示列表
 * @Autor: z22968
 * @Date: 2021-03-01 20:08:55
 * @LastEditors: z22968
 * @LastEditTime: 2021-06-26 17:05:29
-->

<template>
  <div class="list-box">
    <van-checkbox-group v-model="result" @change="minilistChange">
      <div v-if="showLocal" style="height: 2.5rem;color: #666666;font-size: 0.95rem;padding: .6rem .8rem 0 .8rem;">
        <span>最近常用</span>
        <span style="float:right;color:#1989fa;font-size:14px" @click="clearLocalStorage">清空</span>
      </div>
      <div v-for="(item,index) in showList" :key="index">
        <!-- 显示部门 -->
        <van-cell v-if="item.isUser===false" :title="item.name" is-link @click="setInnerNavAndSearch(item.id,item.name)" />
        <!-- 显示群组 -->
        <div v-else-if="item.isUser==='xx'" class="van-cell-checkbox van-ellipsis van-cell--clickable" @click="toggle(index)">
          <van-checkbox :ref="'checkboxes'+index" checked-color="#0000ff" :name="item.id+','+item.name+','+item.isUser">
            <template #icon="props">
              <img v-if="props.checked" class="img-icon" src="@/assets/images/checked.png" style="width: 1em;height: 1em;">
              <!-- <img v-else class="img-icon" :src="props.checked ? `@/assets/images/topic.png` : inactiveIcon"> -->
            </template>
          </van-checkbox>
          <!-- <div v-if="item.isUser==='xx'" class="headImg">
            {{ item.name | filterName }}
          </div> -->
          <div>
            <img src="@/assets/images/icon-group.png" alt="" class="headImg" style="background-color:white">
          </div>
          <div class="name van-ellipsis">
            <span>{{ item.name }}</span>
          </div>
        </div>
        <!-- 显示会议室 -->
        <div v-else-if="item.isRoom" class="van-cell-checkbox van-ellipsis van-cell--clickable" @click="toggle(index)">
          <van-checkbox v-if="!plainChoose" :ref="'checkboxes'+index" checked-color="#0000ff" :name="item.id+','+item.name">
            <template #icon="props">
              <img v-if="props.checked" class="img-icon" src="@/assets/images/checked.png" style="width: 1em;height: 1em;">
              <!-- <img v-else class="img-icon" :src="props.checked ? `@/assets/images/topic.png` : inactiveIcon"> -->
            </template>
          </van-checkbox>
          <div class="headImg subscription">
            <svg class="larkc-svg-icon   " style="width:16px;height:16px;fill:#fff" aria-hidden="true" viewBox="0 0 1024 1024">
              <path d="M682.666667 213.333333h170.666666a42.666667 42.666667 0 0 1 42.666667 42.666667v682.666667a42.666667 42.666667 0 0 1-42.666667 42.666666H170.666667a42.666667 42.666667 0 0 1-42.666667-42.666666V182.357333a42.666667 42.666667 0 0 1 34.773333-41.941333l469.333334-88.234667A42.666667 42.666667 0 0 1 682.666667 94.08V213.333333z m0 85.333334v597.333333h128V298.666667h-128z m-469.333334-76.970667V896h384V149.333333l-384 72.362667zM448 469.333333h42.666667a21.333333 21.333333 0 0 1 21.333333 21.333334v128a21.333333 21.333333 0 0 1-21.333333 21.333333h-42.666667a21.333333 21.333333 0 0 1-21.333333-21.333333v-128a21.333333 21.333333 0 0 1 21.333333-21.333334z" />
            </svg>
          </div>
          <div class="right-info">
            <div class="name van-ellipsis">
              <span>{{ item.name }}</span>
            </div>
            <div class="dept van-ellipsis flex-align-center">
              <svg class="larkc-svg-icon icon " aria-hidden="true" viewBox="0 0 1024 1024" style="width:12px;height:12px;fill:#999">
                <path d="M362.666667 192a106.688 106.688 0 0 0 0 213.333333 106.688 106.688 0 0 0 0-213.333333z m-192 106.666667a192 192 0 1 1 384 0 192 192 0 0 1-384 0z m78.293333 341.333333C171.306667 640 106.666667 703.936 106.666667 785.066667V853.333333h512v-68.266666c0-81.130667-64.64-145.066667-142.293334-145.066667H248.96zM21.333333 785.066667C21.333333 657.813333 123.306667 554.666667 248.96 554.666667h227.413333C602.026667 554.666667 704 657.813333 704 785.066667v115.2c0 21.205333-17.066667 38.4-37.973333 38.4H59.306667C38.4 938.666667 21.333333 921.472 21.333333 900.266667v-115.2zM974.293333 896h-190.72v-85.333333H917.333333v-25.6c0-42.752-36.053333-81.066667-85.333333-81.066667h-55.893333a232.96 232.96 0 0 0-42.026667-85.333333H832c94.293333 0 170.666667 74.496 170.666667 166.4v83.2c0 15.317333-12.8 27.733333-28.373334 27.733333zM704 426.666667c0-23.573333 19.2-42.666667 42.666667-42.666667s42.666667 19.093333 42.666666 42.666667-19.2 42.666667-42.666666 42.666666-42.666667-19.093333-42.666667-42.666666z m42.666667-128c-70.613333 0-128 57.301333-128 128s57.386667 128 128 128 128-57.301333 128-128-57.386667-128-128-128z" />
              </svg>
              <span style="margin-left: 3px">{{ item.thirdDeptName }}</span>
            </div>
          </div>
        </div>
        <!-- 显示人员 -->
        <div v-else class="van-cell-checkbox van-ellipsis van-cell--clickable" @click="toggle(index)">
          <van-checkbox v-if="!plainChoose" :ref="'checkboxes'+index" checked-color="#0000ff" :name="item.id+','+item.name">
            <template #icon="props">
              <img v-if="props.checked" class="img-icon" src="@/assets/images/checked.png" style="width: 1em;height: 1em;">
              <!-- <img v-else class="img-icon" :src="props.checked ? `@/assets/images/topic.png` : inactiveIcon"> -->
            </template>
          </van-checkbox>
          <!-- 若有头像链接则显示头像 -->
          <div v-if="!item.src" class="headImg">
            {{ item.name | filterName }}
          </div>
          <div v-else class="headImg-wrapper">
            <img :src="item.src" alt="" class="headImg">
          </div>
          <div class="right-info">
            <div class="name van-ellipsis">
              <span>{{ item.name }} - {{ item.userId }}</span>
            </div>
            <div class="dept van-ellipsis">
              <span>{{ item.thirdDeptName }}</span>
            </div>
          </div>
        </div>
      </div>
    </van-checkbox-group>
  </div>
</template>

<script>
import { getAvatar } from '@/api/user'
import { getDepartmentDetail, getUserByKey, getGroupByKey } from '@/api/department'
import { getRoomsOrUsers } from '@/api/meeting'
export default {
  filters: {
    filterName(val) {
      var tmp = val.split('(')
      var x = tmp[0]
      x = x.trim()
      // console.log(x)
      return x.slice(x.length - 2, x.length)
    }
  },
  props: {
    // 简单选人功能，单选
    plainChoose: {
      type: Boolean,
      default: false
    },
    // 是否为订阅选人、会议
    isScribe: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      input: '',
      departments: [],
      showList: [],
      result: [],
      showLocal: false
    }
  },
  mounted() {
    if (!this.isScribe) {
      this.getDepartmentDetail(0, null)
    }
    // console.log(this.showList)
  },
  methods: {
    minilistChange() {
      this.$emit('showMiniList', this.result)
    },
    toggle(index) {
      if (this.plainChoose) {
        this.$emit('change', this.showList[index])
      } else {
        this.$refs['checkboxes' + index][0].toggle()
      }
    },
    back() {
      this.$emit('back')
    },
    getDepartmentDetail(departId) {
      this.showLocal = false
      getDepartmentDetail(departId).then(res => {
        // console.log(res)
        if (res.resultCode === 200) {
          // console.log('getDepartmentDetail')
          // console.log(res)
          this.showList = res.data
        } else {
          this.$toast({
            message: '查询失败！',
            type: 'fail',
            duration: 2 * 1000
          })
        }
      }).then(() => {
        for (let i = 0; this.showList.length > 0 && i < this.showList.length; i++) {
          const element = this.showList[i]
          if (element.isUser === true) {
            this.getAvatar(element.id, i)
          } else {
            this.$set(this.showList[i], 'src', null)
          }
        }
      })
    },
    getUserOrMeetingByKey(keyWord) {
      this.showLocal = false
      if (!keyWord.trim()) {
        this.showList = []
        return
      }
      getRoomsOrUsers(keyWord.trim()).then(res => {
        if (res.resultCode === 200) {
          const userList = res.data.users.map(element => {
            return {
              id: element.id,
              name: element.username,
              userId: element.userid,
              src: element.avatar,
              isRoom: false,
              thirdDeptName: element.departs.length ? element.departs[0].name : ''
            }
          })
          const roomList = res.data.rooms.map(element => {
            return {
              id: element.id,
              name: element.name,
              userId: element.userid,
              src: element.avatar,
              isRoom: true,
              thirdDeptName: element.capacity + ' | ' + element.areaName,
              areaName: element.areaName
            }
          })
          this.showList = [...roomList, ...userList].slice(0, 100)
        } else {
          this.$toast({
            message: '查询失败！',
            type: 'fail',
            duration: 2 * 1000
          })
        }
      })
    },
    getUserByKey(keyWord) {
      this.showLocal = false
      getUserByKey(keyWord).then(res => {
        // console.log(res)
        if (res.resultCode === 200) {
          if (res.data.userList !== null) {
            for (let i = 0; i < res.data.userList.length; i++) {
              const element = res.data.userList[i]
              var tmp = {
                id: element.id,
                name: element.username,
                userId: element.userid,
                src: element.avatar,
                isUser: true,
                thirdDeptName: element.thirdDeptName ? element.thirdDeptName.replaceAll('|', '/') : ''
              }
              res.data.userList[i] = tmp
            }
          }
          if (res.data.userList.length > 100) {
            this.showList = res.data.userList.slice(0, 100)
            // console.log(this.showList)
          } else {
            this.showList = res.data.userList
          }
        } else {
          this.$toast({
            message: '查询失败！',
            type: 'fail',
            duration: 2 * 1000
          })
        }
      }).then(() => {
        // console.log('11111111111111111111')
        // for (let i = 0; this.showList.length > 0 && i < this.showList.length; i++) {
        //   const element = this.showList[i]
        //   if (element.isUser === true) {
        //     console.log(element.avatar)
        //     this.$set(this.showList[i], 'src', element.avatar)
        //     // this.getAvatar(element.id, i)
        //   } else {
        //     this.$set(this.showList[i], 'src', null)
        //   }
        // }
      })
    },
    getGroupByKey(keyWord) {
      this.showLocal = false
      getGroupByKey(keyWord).then(res => {
        // console.log(res)
        if (res.resultCode === 200) {
          if (res.data.groupInfoList !== null) {
            for (let i = 0; i < res.data.groupInfoList.length; i++) {
              const element = res.data.groupInfoList[i]
              var tmp = {
                id: element.id,
                name: element.groupName,
                userId: null,
                src: null,
                isUser: 'xx'
              }
              res.data.groupInfoList[i] = tmp
              // console.log(tmp)
            }
          }
          if (res.data.groupInfoList.length > 100) {
            this.showList = res.data.groupInfoList.slice(0, 100)
          } else {
            this.showList = res.data.groupInfoList
          }
          // console.log(this.showList)
        } else {
          this.$toast({
            message: '查询失败！',
            type: 'fail',
            duration: 2 * 1000
          })
        }
      }).then(() => {
      })
    },
    getGroupByLocal() {
      console.log('getGroupByLoca1l')
      this.showLocal = true
      var tmpList = []
      var localStorageList = window.localStorage.getItem('showMiniList')
      if (localStorageList) {
        localStorageList = JSON.parse(localStorageList)
        for (let i = 0; i < localStorageList.length; i++) {
          const element = localStorageList[i]
          var tmp = {
            id: element.split(',')[0],
            name: element.split(',')[1],
            userId: null,
            src: null,
            isUser: 'xx'
          }
          tmpList.push(tmp)
        }
      }
      this.showList = tmpList
    },
    clearLocalStorage() {
      window.localStorage.removeItem('showMiniList')
      this.showList = []
    },
    setInnerNavAndSearch(departId, departName) {
      if (departId !== 0) {
        var tmp = {
          id: departId,
          name: departName
        }
        this.$emit('setInnerNav', tmp)
      }
      this.getDepartmentDetail(departId)
    },
    boxChange(value) {
      console.log(value)
    },
    getAvatar(id, index) {
      console.log('getAvatar')
      getAvatar(id).then(res => {
        if (res.resultCode === 200 && res.data && res.data.avatar && res.data.avatar !== null && res.data.avatar !== '') {
          this.$set(this.showList[index], 'src', res.data.avatar)
        } else {
          this.$set(this.showList[index], 'src', null)
        }
      }).catch(() => {
        this.$set(this.showList[index], 'src', null)
      })
    }
  }
}
</script>

<style lang="scss" scoped>
$headImg-width:45px;
.list-box{
  .van-cell{
    // background-color: red;
    padding: 12px .9rem;
    border-top:1px solid #F6F6F6;
  }
  .van-cell__title span{
    font-size: 1.05rem;
    color: #333333;
  }
  .van-cell-checkbox{
    width: 100%;
    cursor: pointer;
    padding: 1.5rem .9rem;
    line-height: 22px;
    padding-top: 10px;
    padding-bottom: 10px;
    border-top:1px solid #F6F6F6;
    display:flex;
    align-items: center;
  }
  .van-cell-checkbox .van-checkbox{
    height: calc(#{$headImg-width});
    color: var(--header-BG-0);
    width:calc(#{$headImg-width} / 1.5);
    // float:left;
    flex-shrink: 0;
  }
  .van-cell-checkbox span{
    // font-size: 1rem;
  }
  .headImg{
    font-size: 1rem;
    // float: left;
    background-color: var(--header-BG-0);
    width: $headImg-width;
    height: $headImg-width;
    border-radius: calc(#{$headImg-width} / 2);
    line-height: $headImg-width;
    text-align: center;
    color: white;
    margin-right: .6rem;
    &.subscription {
      background-color:#3370ff;
      color: #fff;
    }
  }
  .headImg-wrapper{
    flex-shrink: 0;
  }
  .name{
    // float: left;
    // height: 100%;
    // width: calc(100% - (#{$headImg-width} / 1.5) - (#{$headImg-width} + .6rem));
    font-size: 1rem;
  }
  .right-info{
    display:flex;
    flex-direction: column;
    justify-content: center;
    width: calc(100% - (#{$headImg-width} / 1.5) - (#{$headImg-width} + .6rem));
  }
  .dept{
    margin-top:5px;
    font-size:0.84rem;
    color:#999;
  }
}
</style>
