<!--
 * @Description:组织架构组件
 * @Autor: z22968
 * @Date: 2021-03-01 18:49:53
 * @LastEditors: z22968
 * @LastEditTime: 2021-06-26 17:05:53
-->

<template>
  <div class="organization-box">
    <!-- <van-nav-bar
      left-arrow
      :title="title"
      safe-area-inset-top
      fixed
      right-text="确定"
      @click-left="back"
      @click-right="select"
    /> -->
    <div class="organization-main">
      <div v-if="!isHost" class="search-select">
        <van-popover
          v-model="showSelectPopover"
          trigger="click"
          :actions="actions"
          @select="onSelect"
        >
          <template #reference>
            <div class="search-select-content">{{ selectedType }}</div><van-icon :class="[showSelectPopover?'go':'aa']" name="arrow-down" />
          </template>
        </van-popover>
      </div>
      <van-search v-if="!isHost" v-model="input" left-icon="" :placeholder="placeholder" clearable />
      <van-search v-if="isHost" v-model="input" left-icon="" :placeholder="placeholder" clearable style="border-bottom:none;width:calc(100% - 12px);margin-left:12px" />

      <div v-if="showMiniList.length>0" class="mini-list">
        <div v-for="(item,index) in showMiniList" :key="index" class="mini-headImg" @click="deleteUser(index)">
          <span v-if="item.split(',').length<3&&item.split(',')[1].length>=2">
            {{ item.split(',')[1]| filterName }}
          </span>
          <img v-else-if="item.split(',').length>2" src="@/assets/images/icon-group.png" class="mini-headImg-img" style="background-color:white">
          <img v-if="srcMap[item.split(',')[0]]!==null" :src="srcMap[item.split(',')[0]]" class="mini-headImg-img">
        </div>
      </div>
      <!--  -->
      <div v-if="showMiniList.length>0" class="mini-list-separator" />
      <div v-if="!isSearch" ref="inner-nav" class="inner-nav">
        <span class="inner-nav-item" @click="getDetail(-1,0)">通讯录</span>
        <span v-for="(item,index) in departments" :key="index" class="inner-nav-item" @click="getDetail(index,item.id)">
          <van-icon name="arrow" />{{ item.name }}
        </span>
      </div>
      <div
        class="show-list-box"
        :class="{'show-list-box-select':showMiniList.length>0,
                 'show-list-box-search':showMiniList.length===0&&isSearch,
                 'show-list-box-all':showMiniList.length>0&&isSearch}"
      >
        <showList v-if="plainChoose" ref="showList" :is-scribe="isScribe" :plain-choose="plainChoose" @change="handleChange" />
        <showList v-else ref="showList" @setInnerNav="setInnerNav" @showMiniList="setMiniList" />
        <div class="safe-area-inset" />
      </div>
    </div>
    <div class="foot-bottom-fix">
      <div class="foot">
        <van-button type="info" class="cancel" @click="back">取消</van-button>
        <van-button v-if="!plainChoose" type="info" @click="select">确定</van-button>
      </div>
      <div class="safe-area-inset" />
    </div>
  </div>
</template>

<script>
import { getAvatar } from '@/api/user'
import showList from './components/showList'
import { debounce } from '@/utils'
export default {
  components: { showList },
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
    title: {
      type: String,
      default: '添加参会者'
    },
    tmpForm: {
      type: Object,
      default: () => {}
    },
    isHost: {
      type: Boolean,
      default: false
    },
    tmpSrcMap: {
      type: Object,
      default: () => {}
    },
    // 简单选人功能，单选
    plainChoose: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请输入'
    },
    // 是否为订阅联系人或会议室
    isScribe: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      selectedType: '人员',
      showSelectPopover: false,
      actions: [{ text: '人员' },
        { text: '群组' }],
      input: '',
      departments: [],
      showList: [],
      showMiniList: [],
      isSearch: false,
      // 储存用户id与用户头像的key-value
      srcMap: {},
      timeOut: null
    }
  },
  watch: {
    input(val) {
      this.debounceSearch(val)
    }
  },
  mounted() {
    this.srcMap = this.tmpSrcMap
    if (this.plainChoose) {
      this.srcMap = {}
    }
    if (this.isScribe) {
      this.isSearch = true
    }
    if (this.isHost) {
      this.showMiniList = this.plainChoose ? [] : this.tmpForm.hosts
    } else {
      this.showMiniList = this.tmpForm.tmpParticipants
    }
    this.$refs.showList.result = this.showMiniList
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
    this.debounceSearch = debounce(this.searchBykeyWord, 200)
  },
  destroyed() {
    window.removeEventListener('popstate', this.back, false)
  },
  methods: {
    onSelect(val) {
      console.log(val.text)
      this.input = null
      this.selectedType = val.text
      this.searchBykeyWord()
    },
    back() {
      this.$emit('back')
    },
    setInnerNav(item) {
      console.log(item)
      for (let i = 0; i < this.departments.length; i++) {
        const element = this.departments[i]
        if (item.id === element.id) {
          return
        }
      }
      this.departments.push(item)
      setTimeout(() => {
        this.$refs['inner-nav'].scrollLeft = 1000
      }, 150)
    },
    getDetail(index, departId) {
      console.log(departId)
      this.departments = this.departments.slice(0, index + 1)
      this.$refs.showList.getDepartmentDetail(departId)
    },
    setMiniList(list) {
      this.showMiniList = list
      for (let i = 0; i < list.length; i++) {
        const element = list[i]
        // console.log(element)
        if (element.split(',').length < 3) {
          this.getAvatar(element.split(',')[0])
        }
      }
    },
    handleChange(item) {
      this.$emit('change', item)
    },
    deleteUser(index) {
      this.showMiniList = this.showMiniList.splice(index, 1)
    },
    searchBykeyWord(value) {
      if (this.isScribe) {
        this.$refs.showList.getUserOrMeetingByKey(value.trim())
        return
      }
      if (value !== '' && value !== null && value !== undefined) {
        this.isSearch = true
        clearTimeout(this.timeOut)
        this.timeOut = setTimeout(() => {
          console.log(value)
          if (this.selectedType === '人员') {
            this.$refs.showList.getUserByKey(value)
          } else {
            this.$refs.showList.getGroupByKey(value)
          }
        }, 500)
      } else {
        clearTimeout(this.timeOut)
        this.isSearch = false
        if (this.selectedType === '人员') {
          if (this.departments.length > 0) {
            this.$refs.showList.getDepartmentDetail(this.departments[this.departments.length - 1].id)
          } else {
            this.$refs.showList.getDepartmentDetail(0)
          }
        } else {
          this.isSearch = true
          this.$refs.showList.getGroupByLocal()
        }
      }
    },
    select() {
      console.log('select')
      var localStorageList = window.localStorage.getItem('showMiniList')
      if (localStorageList) {
        localStorageList = JSON.parse(localStorageList)
        localStorageList = localStorageList.concat(this.showMiniList)
        localStorageList = [...new Set(localStorageList)]
      } else {
        localStorageList = this.showMiniList
      }
      var showLocalList = []
      for (let i = 0; i < localStorageList.length; i++) {
        const element = localStorageList[i]
        if (element.indexOf(',xx') !== -1) {
          showLocalList.push(element)
        }
      }
      window.localStorage.setItem('showMiniList', JSON.stringify(showLocalList))

      var tmp = {
        showMiniList: this.showMiniList,
        srcMap: this.srcMap
      }
      if (this.isHost) {
        this.$emit('hostResult', tmp)
      } else {
        this.$emit('participantsResult', tmp)
      }
    },
    getAvatar(id) {
      if (this.srcMap[id]) {
        return
      } else if (this.srcMap[id] === null) {
        return
      } else {
        getAvatar(id).then(res => {
          if (res.resultCode !== 200) {
            this.$set(this.srcMap, id, null)
            this.$set(this.srcMap, 'user' + id, null)
          } else {
            if (res.data && res.data.avatar && res.data.avatar !== null && res.data.avatar !== '') {
              this.$set(this.srcMap, id, res.data.avatar)
            } else {
              this.$set(this.srcMap, id, null)
            }
            if (res.data && res.data.userid && res.data.userid !== null && res.data.userid !== '') {
              this.$set(this.srcMap, 'user' + id, res.data.userid)
            } else {
              this.$set(this.srcMap, 'user' + id, null)
            }
          }
        }).catch(() => {
          this.$set(this.srcMap, id, null)
          this.$set(this.srcMap, 'user' + id, null)
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
$mini-headImg-width:2rem;
$list-height:calc(100vh - 50px - 50px - 3rem);
$search-input-height: 35px;
.search-select{
  position: relative;
  float: left;
  margin: 10px 10px 10px 12px;
  height: $search-input-height;
  line-height: $search-input-height;
  font-size: 14px;
  width: 90px;
  background: #f7f8fa;
  .van-popover__wrapper{
    width: 100%;
  }
  .search-select-content{
    width: calc(100% - 13px);
    text-align: center;
  }
  i{
    position: absolute;
    right: 13px;
    top: 8px;
  }
  .aa{
    transition: all .3s;
  }
  .go{
      transform:rotate(-180deg);
      transition: all .3s;
  }
}

.van-search{
  border-bottom:none;
  float:left;
  padding: 10px 12px 10px 0px;
  width: calc(100% - 112px);
  .van-cell{
    padding-top: 0px;
    padding-bottom: 0px;
  }
  ::v-deep.van-field__control {
    height: $search-input-height;
  }
}
.organization-box{
  height: 100vh;
  background-color: white;
  position:relative;
}
.organization-main{
  width: 100%;
  // padding-top: 46px;
  background-color: white;
}
.organization-main .van-field__control{
  background-color:#F6F6F6 ;
  padding: .2rem .3rem;
  color: #666666;
}
.organization-main .van-cell::after{
  border:none
}
.inner-nav{
  float: left;
  height: 2.5rem;
  width: 100%;
  overflow: hidden;
  overflow-x:scroll;
  white-space: nowrap;
  padding: .6rem .8rem 0 .8rem;
}
.inner-nav-item{
  margin: 1px .2rem;
  font-size: .95rem;
  color: rgb(83, 83, 247);
  display: inline-block;

}
.inner-nav-item-active{
  margin: 1px .2rem;
  font-size: .95rem;
  color: #666666;
  display: inline-block;
}

.inner-nav-item .van-icon{
  font-size: .6rem;
  margin-right:.5rem;
}
.inner-nav-item-active .van-icon{
  font-size: .6rem;
  margin-right:.5rem;
}
.mini-list{
      width: calc(100% - 24px);
    margin: .2rem 12px;
  overflow: hidden;
  overflow-x:scroll;
  white-space: nowrap;
}
.mini-list-separator{
  width: 100%;
  height: 10px;
  background-color:#F6F6F6;
}
.mini-headImg{
  position: relative;
  background-color: var(--header-BG-0);
  width: $mini-headImg-width;
  height: $mini-headImg-width;
  border-radius: calc(#{$mini-headImg-width} / 2);
  text-align: center;
  color: white;
  margin-right: .6rem;
  display: inline-block;
  overflow: hidden;
}
.mini-headImg span{
  line-height: calc(#{$mini-headImg-width} * 2);
  width: calc(#{$mini-headImg-width} * 2);
  font-size: 1.2rem;
  transform-origin:0 0;
  transform: scale(0.5);
  -ms-transform: scale(0.5);         /* IE 9 */
  -ms-transform-origin:0 0;       /* IE 9 */
  -webkit-transform: scale(0.5); /* Safari 和 Chrome */
  -webkit-transform-origin:0 0;   /* Safari 和 Chrome */
  -moz-transform: scale(0.5);        /* Firefox */
  -moz-transform-origin:0 0;      /* Firefox */
  -o-transform: scale(0.5);      /* Opera */
  -o-transform-origin:0 0;        /* Opera */
  display:inline-block;
}
.mini-headImg img{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: calc(#{$mini-headImg-width} / 2);
  width: #{$mini-headImg-width} ;
  vertical-align:middle
}
.show-list-box{
  height: $list-height;
  width: 100vw;
  overflow-y: scroll;
}
.show-list-box-select{
  height: calc( #{$list-height} - 3rem );
}
.show-list-box-search{
  height: calc( #{$list-height} + 3rem );
}

.show-list-box-all{
  height: calc( #{$list-height} - 1rem );
}
.foot-bottom-fix{
  -webkit-transform: translate3d(0,0,1px); // 解决在ios端z-index失效问题
  transform: translate3d(0,0,1px); // 解决在ios端z-index失效问题
}
</style>
<style >
.van-popover__action{
  width: 90px;
}
</style>
