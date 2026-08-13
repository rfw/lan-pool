// 1. 生成或获取一个持久化的用户唯一 ID (替代 Cookie)
const getClientId = () => {
  let id = localStorage.getItem('ga_client_id');
  if (!id) {
    id = crypto.randomUUID(); // 生成唯一 ID
    localStorage.setItem('ga_client_id', id);
  }
  return id;
};

/**
 * 纯代码发送 GA4 统计
 * @param eventName 事件名称
 * @param params 附加参数
 */
export async function trackEvent(eventName: string, params: Record<string, any> = {}) {
  const MEASUREMENT_ID = 'G-H1YHYSV49V'; // 替换你的衡量 ID
  const API_SECRET = 'PGZhLgogSwym8oC-8gz-OA';  // 替换你的 API 密钥

  const url = `https://www.google-analytics.com/mp/collect?measurement_id=${MEASUREMENT_ID}&api_secret=${API_SECRET}`;

  const payload = {
    client_id: getClientId(),
    events: [
      {
        name: eventName,
        params: {
          ...params,
          engagement_time_msec: "100", // 可选：模拟用户停留时间
          platform: "Tauri-Windows",    // 自定义参数，方便在后台筛选
        },
      },
    ],
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('GA 统计发送失败:', await response.text());
    }
  } catch (err) {
    console.error('GA 网络请求错误:', err);
  }
}