// 云函数：获取活动信息
// 该函数用于根据活动ID获取活动的详细信息
// 输入：活动ID
// 输出：活动信息对象

const cloud = require('wx-server-sdk');

cloud.init();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    activity: null,
    message: "getActivity 占位响应"
  };
};