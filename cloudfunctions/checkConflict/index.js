// checkConflict/index.js

const cloud = require('wx-server-sdk');

cloud.init();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    ok: true,
    received: event,
    env: wxContext,
    conflicts: [],
    message: "checkConflict 占位响应"
  };
};