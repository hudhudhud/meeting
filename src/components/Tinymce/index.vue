<template>
  <div :class="{fullscreen:fullscreen}" class="tinymce-container" :style="{width:containerWidth}">
    <textarea :id="tinymceId" class="tinymce-textarea" />
    <div class="editor-custom-btn-container">
    </div>
  </div>
</template>

<script>
/**
 * docs:
 * https://panjiachen.github.io/vue-element-admin-site/feature/component/rich-editor.html#tinymce
 */
import plugins from './plugins'
import toolbar from './toolbar'
import load from './dynamicLoadScript'
// import { uploadFile } from '@/api/storage'

// why use this cdn, detail see https://github.com/PanJiaChen/tinymce-all-in-one
const tinymceCDN = '/tinymce/tinymce.min.js'

export default {
  name: 'Tinymce',
  props: {
    id: {
      type: String,
      default: function() {
        return 'vue-tinymce-' + +new Date() + ((Math.random() * 1000).toFixed(0) + '')
      }
    },
    value: {
      type: String,
      default: ''
    },
    toolbar: {
      type: Array,
      required: false,
      default() {
        return []
      }
    },
    menubar: {
      type: String,
      default: 'file edit insert view format table'
    },
    height: {
      type: [Number, String],
      required: false,
      default: 360
    },
    width: {
      type: [Number, String],
      required: false,
      default: 'auto'
    }
  },
  data() {
    return {
      hasChange: false,
      hasInit: false,
      tinymceId: this.id,
      fullscreen: false,
      languageTypeList: {
        'en': 'en',
        'zh': 'zh_CN',
        'es': 'es_MX',
        'ja': 'ja'
      }
    }
  },
  computed: {
    containerWidth() {
      const width = this.width
      if (/^[\d]+(\.[\d]+)?$/.test(width)) { // matches `100`, `'100'`
        return `${width}px`
      }
      return width
    }
  },
  watch: {
    value(val) {
      if (!this.hasChange && this.hasInit) {
        this.$nextTick(() =>
          window.tinymce.get(this.tinymceId).setContent(val || ''))
      }
    }
  },
  mounted() {
    this.init()
  },
  activated() {
    if (window.tinymce) {
      this.initTinymce()
    }
  },
  deactivated() {
    this.destroyTinymce()
  },
  destroyed() {
    this.destroyTinymce()
  },
  methods: {
    init() {
      // dynamic load tinymce from cdn
      load(tinymceCDN, (err) => {
        if (err) {
          this.$message.error(err.message)
          return
        }
        window.tinymce.baseURL = window.location.origin + '/tinymce'
        this.initTinymce()
      })
    },
    initTinymce() {
      const _this = this
      window.tinymce.init({
        mobile: {
          // menubar: true,
          // theme: 'mobile'
        },
        branding: true, // 是否禁用“Powered by TinyMCE”
        selector: `#${this.tinymceId}`,
        language: this.languageTypeList['zh'],
        height: this.height,
        body_class: 'panel-body ',
        object_resizing: false,
        toolbar: this.toolbar.length > 0 ? this.toolbar : toolbar,
        menubar: false, // this.menubar,
        plugins: plugins,
        min_height: 120,
        max_height: 300,
        autoresize_bottom_margin: 10,
        end_container_on_empty_block: true,
        powerpaste_word_import: 'clean',
        code_dialog_height: 450,
        code_dialog_width: 1000,
        advlist_bullet_styles: 'square',
        advlist_number_styles: 'default',
        imagetools_cors_hosts: ['www.tinymce.com', 'codepen.io'],
        default_link_target: '_blank',
        link_title: false,
        nonbreaking_force_tab: true, // inserting nonbreaking space &nbsp; need Nonbreaking Space Plugin
        convert_urls: false, // 该项默认为true，为true时url或者文件路径都会被替换为相对路径
        init_instance_callback: editor => {
          console.log('edit init....')
          // document.getElementById('tinymce').setAttribute('contenteditable', true)
          if (_this.value) {
            editor.setContent(_this.value)
          }
          _this.hasInit = true
          editor.on('NodeChange Change KeyUp SetContent', () => {
            // console.log('editor click....')
            this.hasChange = true
            this.$emit('input', editor.getContent())
          })
        },
        // urlconverter_callback: function(url, node, on_save, name) {
        //   // Do some custom URL conversion
        //   console.log('urlconverter_callback...',arguments)

        //   // Return new URL
        //   return url
        // },
        setup(editor) {
          editor.on('FullscreenStateChanged', (e) => {
            _this.fullscreen = e.state
          })
        },
        images_upload_handler: (blobInfo, success, failure) => {
          // 上传图片
          // const formData = new FormData()
          // formData.append('file', blobInfo.blob())
          // formData.append('fileSource', 'SUPPORT_CENTER_DOC')
          // uploadFile(formData).then(res => {
          //   console.log(res.resultCode)
          //   if (res.resultCode === 200) {
          //     success(res.data.url)
          //     return
          //   }
          //   failure('上传失败')
          // }).catch(() => {
          //   failure('上传出错')
          // })
        }
      })
    },
    destroyTinymce() {
      const tinymce = window.tinymce.get(this.tinymceId)
      if (this.fullscreen) {
        tinymce.execCommand('mceFullScreen')
      }

      if (tinymce) {
        tinymce.destroy()
      }
    },
    setContent(value) {
      window.tinymce.get(this.tinymceId).setContent(value)
    },
    getContent() {
      window.tinymce.get(this.tinymceId).getContent()
    },
    imageSuccessCBK(arr) {
      const _this = this
      arr.forEach(v => {
        window.tinymce.get(_this.tinymceId).insertContent(`<img class="wscnph" src="${v.url}" >`)
      })
    }
  }
}
</script>

<style scoped>
.tinymce-container {
  position: relative;
  line-height: normal;
}
.tinymce-container>>>.mce-fullscreen {
  z-index: 10000;
}
.tinymce-textarea {
  visibility: hidden;
  z-index: -1;
}
.editor-custom-btn-container {
  position: absolute;
  right: 4px;
  top: 4px;
  /*z-index: 2005;*/
}
.fullscreen .editor-custom-btn-container {
  z-index: 10000;
  position: fixed;
}
.editor-upload-btn {
  display: inline-block;
}
.tinymce-container >>> .tox .tox-tbtn{
  width:21px;
  height:24px;
}
.tinymce-container >>> .tox .tox-tbtn--select{
  width:60px;
}
.tinymce-container >>> .tox-statusbar{
  display:none ;
}
.tinymce-container >>> .tox.tox-platform-touch .tox-split-button .tox-tbtn:first-child{
  width:21px;
}
.tinymce-container >>> .tox .tox-toolbar__group{
  padding:0;
}
.tinymce-container >>> .tox-tinymce{
  border: 1px solid #ebedf0;
}
.tinymce-container >>> .tox .tox-toolbar,
.tinymce-container >>> .tox .tox-toolbar__overflow, 
.tinymce-container >>> .tox .tox-toolbar__primary{
  border-bottom: 1px solid #ebedf0;
  background:none;
}
.tinymce-container >>> .tox:not([dir=rtl]) .tox-toolbar__group:not(:last-of-type){
  border-right: 1px solid #ebedf0;
}
</style>
