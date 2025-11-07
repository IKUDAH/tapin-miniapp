// 云函数：发送通知
// 该函数用于向用户发送活动相关的通知信息

const cloud = require('wx-server-sdk');

cloud.init();

/**
 * 通知推送占位函数
 * @param {object} event - 小程序端传入的参数
 * @param {object} context - 调用上下文
 */
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    message: "notify 占位响应"
  };
};