// 云函数：取消报名
// 该函数处理用户取消活动报名的逻辑

const cloud = require('wx-server-sdk');

cloud.init();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    message: "cancelSignup 占位响应"
  };
};