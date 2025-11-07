// 云函数：用户报名处理逻辑
const cloud = require('wx-server-sdk');

cloud.init();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    message: "signUp 占位响应"
  };
};