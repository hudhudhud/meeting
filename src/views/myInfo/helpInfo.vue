<template>
  <div class="help-info-list">
    <van-search v-model="searchStr" placeholder="请输入搜索关键词" />
    <van-pull-refresh v-model="refreshing" class="list-content" @refresh="onRefresh">
      <van-list	v-model="loading" :finished="finished" finished-text="没有更多了" @load="getData">
        <van-cell v-for="(item,i) of helpList" :key="i" @click="showHelpDetail(item)">
          <template #title>
            <span>{{ i+1 }}.</span>
            <span>{{ item.title }}</span>
          </template>
        </van-cell>
      </van-list>
    </van-pull-refresh>
    <van-popup v-model="showPopup" :overlay="false"	:class="transitionClass" position="right" :style="{ height: '100%',width:'100%' }">
      <MyLoading v-model="helpInfoLoading"/>
      <div v-if="showHelpInfo&&currentHelpInfo" class="help-info-detail" v-html="currentHelpInfo.description"/>
    </van-popup>
  </div>
</template>
<script>
import { helpInfo, helpInfoDetail } from '@/api/myInfo'
import FixIosSlide from '@/views/slidemixin/FixIosSlide'
import { ImagePreview } from 'vant'
export default ({
  data() {
    return {
      loading: false,
      finished: false,
      refreshing: false,
      searchStr: '',
      helpList: [],
      pageNo: 1,
      pageSize: 20,
      showHelpInfo: false,
      currentHelpInfo: false,
      showPopup: false,
      helpInfoLoading: false
    }
  },
  mixins: [FixIosSlide],
  destroyed() {
    window.removeEventListener('popstate', this.back, false)
  },
  watch: {
    searchStr: {
      handler() {
        this.onRefresh()
      }
    }
  },
  mounted() {
    this.onRefresh()
    window.addEventListener('popstate', this.back, false)
    history.pushState(null, null, document.URL)
  },
  methods: {
    onRefresh() {
      this.finished = false
      this.loading = true
      this.pageNo = 1
      this.helpList = []
      this.getData()
    },
    getData() {
      this.refreshing = false
      helpInfo({
        condition: {
          title: this.searchStr,
          published: true, // 是否发布
          moduleId: 12 // 移动端帮助中心类别id
        },
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        asc: 1
      }).then(res => {
        if (res.resultCode === 200) {
          if (Array.isArray(res.data.content)) {
            if (this.pageNo === 1) {
              this.helpList = res.data.content
            } else {
              this.helpList.push(...res.data.content)
            }
          }
          if (this.helpList.length >= res.data.totalElements) {
            this.finished = true
          } else {
            this.pageNo++
          }
        }
      }).finally(() => {
        this.loading = false
        this.refreshing = false
      })
    },
    showHelpDetail(item) {
      this.helpInfoLoading = true
      this.currentHelpInfo = null
      helpInfoDetail(item.id).then(res => {
        this.currentHelpInfo = res.data
        this.$nextTick(() => {
          document.querySelector('.help-info-detail').addEventListener('click', this.imgPreview)
        })
      }).finally(() => {
        this.helpInfoLoading = false
      })
      this.showPopup = true
      this.showHelpInfo = true
      history.pushState(null, null, document.URL)
    },
    back() {
      if (document.querySelector('.help-info-detail')) {
        document.querySelector('.help-info-detail').removeEventListener('click', this.imgPreview)
      }
      if (this.showPopup) {
        this.closePopupContent()
      } else {
        this.$emit('closeHelpInfo')
      }
    },
    closePopupContent() {
      if (this.isIos) {
        if (this.ismoving) {
          console.log('this.ismoved')
          this.transitionClass['iso-no-transition'] = true
        } else {
          console.log('this.not-ismoved')
          this.transitionClass['iso-no-transition'] = false
        }
      }
      this.showPopup = false
      setTimeout(() => {
        this.showHelpInfo = false
      }, 300)
    },
    imgPreview(e) {
      if (e.target.tagName === 'IMG' && (!e.target.parentElement || e.target.parentElement.tagName !== 'A' || !e.target.parentElement.href)) {
        const urls = []
        const imgEles = document.querySelectorAll('.help-info-detail img')
        if (imgEles.length) {
          Array.from(imgEles).forEach(it => {
            urls.push(it.src)
          })
        }
        ImagePreview(urls)
      }
    }
  }
})
</script>
<style scoped lang="scss">
.help-info-list{
    width:100%;
    height:100%;
    background: #fff;
    overflow:hidden;
    .van-search{
        padding:9px 12px 6px 12px;
        .van-search__content{
            height: 30px;
            background: #F5F5F5;
            border-radius: 15px;
        }
        .van-cell{
           display: flex;
           align-items: center;
        }
        ::v-deep.van-icon-search{
            color:#979797;
        }
    }
    .list-content{
        // padding-top:45px;
        height:100%;
        overflow-y: auto;
        box-sizing: border-box;
        .van-cell{
            padding:14px 16px;
            .van-cell__title{
                display:flex;
                font-size: 14px;
                font-family: PingFangSC-Regular, PingFang SC;
                font-weight: 400;
                color: #222222;
                line-height: 20px;
            }
        }
    }
}

.help-info-detail{
  width:100%;
  height:100%;
  padding:10px;
  box-sizing: border-box;
  ::v-deep img{
    max-width:100%;
  }
}
</style>
