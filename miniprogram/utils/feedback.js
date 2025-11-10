const ERROR_LOG_KEY = "tapinErrorLogs";
const MAX_LOGS = 50;

const getLogs = () => {
  const logs = wx.getStorageSync(ERROR_LOG_KEY);
  return Array.isArray(logs) ? logs : [];
};

const logError = (source, error) => {
  const logs = getLogs();
  logs.unshift({
    source,
    message: error?.message || error?.errMsg || String(error),
    stack: error?.stack || "",
    time: Date.now()
  });
  wx.setStorageSync(ERROR_LOG_KEY, logs.slice(0, MAX_LOGS));
};

const showError = (message, source, error) => {
  if (source) logError(source, error || message);
  wx.showToast({ title: message || "操作失败，请重试", icon: "none" });
};

const clearLogs = () => {
  wx.removeStorageSync(ERROR_LOG_KEY);
};

module.exports = {
  showError,
  logError,
  getLogs,
  clearLogs
};