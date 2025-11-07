// 云函数：列出所有活动
// 该函数用于获取当前所有活动的列表，并返回给小程序端。

const cloud = require('wx-server-sdk');

cloud.init();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    items: [],
    message: "listActivities 占位响应"
  };
};