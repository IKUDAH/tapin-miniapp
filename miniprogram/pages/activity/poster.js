const { getActivityById } = require("../../utils/activity");

const CANVAS_ID = "posterCanvas";
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 900;

Page({
  data: {
    activity: null,
    posterPath: ""
  },
  onLoad(options) {
    const { id = "" } = options;
    const activity = getActivityById(id);
    if (!activity) {
      wx.showToast({ title: "活动不存在", icon: "none" });
      setTimeout(() => wx.navigateBack({ delta: 1 }), 600);
      return;
    }
    this.setData({ activity }, () => this.drawPoster());
  },
  drawPoster() {
    const { activity } = this.data;
    if (!activity) return;

    const ctx = wx.createCanvasContext(CANVAS_ID, this);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(80, 80, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.setFillStyle("#ffffff");
    ctx.setFontSize(36);
    ctx.setTextAlign("left");
    ctx.fillText("TapIn 活动", 160, 90);

    ctx.setFillStyle("#ffffff");
    ctx.setFontSize(48);
    ctx.fillText(activity.title, 60, 200);

    ctx.setFontSize(28);
    ctx.setFillStyle("#cbd5f5");
    const lines = [
      `时间：${activity.startAt || "待定"}`,
      `地点：${activity.venue || "待定"}`,
      `名额：${activity.quota > 0 ? `${activity.signed || 0} / ${activity.quota}` : `${activity.signed || 0} / 无限制`}`,
      `费用：${activity.fee && activity.fee !== "免费" ? activity.fee : "免费"}`
    ];
    lines.forEach((text, index) => {
      ctx.fillText(text, 60, 270 + index * 50);
    });

    ctx.setFillStyle("#ffffff");
    ctx.setFontSize(26);
    ctx.setLineWidth(1.5);
    ctx.setTextAlign("left");

    const desc = (activity.description || "暂无说明").replace(/\r\n|\n/g, "\n");
    const descLines = this.wrapText(ctx, desc, 480);
    ctx.fillText("活动说明", 60, 470);
    descLines.forEach((text, idx) => {
      ctx.fillText(text, 60, 520 + idx * 40);
    });

    ctx.setFillStyle("#1d4ed8");
    ctx.fillRect(60, 780, 480, 80);
    ctx.setFillStyle("#ffffff");
    ctx.setFontSize(32);
    ctx.setTextAlign("center");
    ctx.fillText("扫码报名 · TapIn", 300, 832);

    ctx.draw(false, () => {
      wx.canvasToTempFilePath({
        canvasId: CANVAS_ID,
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        destWidth: CANVAS_WIDTH,
        destHeight: CANVAS_HEIGHT,
        success: res => this.setData({ posterPath: res.tempFilePath }),
        fail: () => wx.showToast({ title: "生成海报失败", icon: "none" })
      }, this);
    });
  },
  wrapText(ctx, text, maxWidth) {
    const words = text.split("");
    let line = "";
    const lines = [];
    words.forEach(char => {
      const testLine = line + char;
      const width = ctx.measureText(testLine).width;
      if (width > maxWidth && line) {
        lines.push(line);
        line = char;
      } else {
        line = testLine;
      }
    });
    if (line) lines.push(line);
    return lines.slice(0, 6);
  },
  handleSavePoster() {
    const { posterPath } = this.data;
    if (!posterPath) {
      wx.showToast({ title: "海报仍在生成中", icon: "none" });
      return;
    }
    wx.saveImageToPhotosAlbum({
      filePath: posterPath,
      success: () => wx.showToast({ title: "已保存到相册", icon: "none" }),
      fail: () => wx.showToast({ title: "保存失败，请检查权限", icon: "none" })
    });
  },
  handleShareImage() {
    const { posterPath } = this.data;
    if (!posterPath) {
      wx.showToast({ title: "海报仍在生成中", icon: "none" });
      return;
    }
    wx.previewImage({
      urls: [posterPath]
    });
  },
  handleCopyText() {
    const { activity } = this.data;
    if (!activity) return;
    const text = [
      `活动：${activity.title}`,
      `时间：${activity.startAt || "待定"}`,
      `地点：${activity.venue}`,
      `名额：${activity.quota > 0 ? activity.quota : "无限制"}`,
      `说明：${activity.description}`
    ].join("\n");
    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({ title: "已复制活动信息", icon: "none" });
      }
    });
  },
  onShareAppMessage() {
    const { activity } = this.data;
    if (!activity) return {};
    return {
      title: `${activity.title} - TapIn 活动`,
      path: `/pages/activity/detail?id=${activity._id}`
    };
  }
});