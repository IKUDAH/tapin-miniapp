// 主要按钮组件的逻辑
Component({
  properties: {
    // 按钮文本
    text: {
      type: String,
      value: '按钮'
    },
    // 按钮类型
    type: {
      type: String,
      value: 'default' // 可选值：default, primary, warning, danger
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    // 按钮点击事件
    handleClick() {
      if (!this.data.disabled) {
        this.triggerEvent('click');
      }
    }
  }
});