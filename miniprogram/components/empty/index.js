// TODO: 接口对接阶段替换为云端数据
Component({
  properties: {
    text: {
      type: String,
      value: ""
    },
    actionText: {
      type: String,
      value: ""
    }
  },
  methods: {
    handleAction() {
      if (!this.data.actionText) return;
      this.triggerEvent("action");
    }
  }
});