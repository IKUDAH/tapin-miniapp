// 云函数：创建活动
// 该函数用于处理创建活动的请求，接收活动信息并存储到数据库中。

const cloud = require('wx-server-sdk');

cloud.init();

/**
 * 活动创建占位函数
 * @param {object} event - 小程序端传入的数据
 * @param {object} context - 调用上下文
 */
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    message: "createActivity 占位响应"
  };
};