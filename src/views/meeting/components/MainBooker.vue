<template>
  <div>
    <van-search
      v-model="keyword"
      show-action
      placeholder="搜索"
      @search="onSearch"
      @cancel="onCancel"
    />
    <van-radio-group v-model="radio">
      <van-cell-group>
        <van-cell v-for="item in mainBookerList" :key="item.id" :title="item.username + ' ' + item.empCode" clickable @click="selectValue=item.id">
          <template #right-icon>
            <van-radio :name="item.id" />
          </template>
        </van-cell>
      </van-cell-group>
    </van-radio-group>
  </div>
  
</template>
<script>
import { queryUserByKeyword } from '@/api/user'
export default {
  data() {
    return {
      keyword: '',
      selectValue: 0,
      mainBookerList: []
    }
  },
  created() {
      debugger
    this.getMainBooker()  

  },
  mounted() {
    history.pushState(null, null, document.URL)
    window.addEventListener('popstate', this.back, false)
  },
  methods: {
    onSearch(val) {
 
    },
    onCancel() {
    
    },
    getMainBooker() {
      queryUserByKeyword('').then(res => {
        this.mainBookerList = res.data.userList  
      })  
    },
    back() {
      this.$emit('back')
    }
  }
}
</script>
