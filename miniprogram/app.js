App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用基础库 2.2.3 或以上版本');
      return;
    }
    wx.cloud.init({
      env: 'cloud1-8geojspz4657c289',   // 形如：cloud1-xxxxxx
      traceUser: true
    });
  }
});
