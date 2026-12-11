// 彩云天气：活动推广净化，2026-12-12
// 仅处理活动 JSON；不替换 Authorization，不修改会员、订阅或天气数据。
function cleanActivity(url, body) {
  const match = /^https?:\/\/(wrapper\.cyapi\.cn|api\.caiyunapp\.com|cdn-w\.caiyunapp\.com)\/v1\/activity(?:\?|$)/i.exec(url || "");
  if (!match || typeof body !== "string") return null;
  let data;
  try { data = JSON.parse(body); } catch (_) { return null; }
  if (!data || typeof data !== "object" || Array.isArray(data) || !Array.isArray(data.activities)) return null;
  if (data.status != null && data.status !== "ok") return null;
  let changed = false;
  const promotional = /(?:广告|推广|促销|营销|开屏|悬浮广告|banner|advertisement|promotion|splash_ad|floating_ad)/i;
  function prune(list) {
    return list.filter(item => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return true;
      const desc = [item.name, item.type, item.title].filter(v => typeof v === "string").join(" ");
      if (item.is_ad === true || item.isAd === true || promotional.test(desc)) { changed = true; return false; }
      if (Array.isArray(item.items)) item.items = prune(item.items);
      return true;
    });
  }
  // Wrapper activity is the original promotion-only endpoint. Preserve envelope
  // and existing grouping structure instead of returning a fabricated response.
  if (match[1].toLowerCase() === "wrapper.cyapi.cn") {
    if (data.activities.length) {
      data.activities = data.activities.every(v => v && typeof v === "object" && Array.isArray(v.items))
        ? data.activities.map(v => ({...v, items: []}))
        : [];
      changed = true;
    }
  } else {
    // Keep weather/navigation items; remove explicitly identifiable promotions.
    data.activities = prune(data.activities);
  }
  if (changed && typeof data.interval === "number" && data.interval > 0) data.interval = Math.max(data.interval, 2592000);
  return changed ? JSON.stringify(data) : null;
}
(() => {
  try {
    const body = cleanActivity($request.url, $response.body);
    $done(body === null ? {} : {body});
  } catch (_) { $done({}); }
})();
