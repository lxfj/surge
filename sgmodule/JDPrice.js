// JDPrice: retain only the non-login device ID required by the price widgets.
(() => {
  const notify = text => $notification.post('JDPrice', text, '');
  try {
    if (!/^https:\/\/apapia-sqk-weblogic\.manmanbuy\.com\/baoliao\/center\/menu(?:\?.*)?$/.test($request.url)) return;
    const match = /(?:^|&)c_mmbDevId=([^&]{1,384})(?:&|$)/.exec($request.body || '');
    const id = match && decodeURIComponent(match[1]);
    if (!id || !/^[a-zA-Z0-9_.:-]{4,128}$/.test(id)) {
      notify('未找到设备标识，请重新打开慢慢买「我的」');
      return;
    }
    // The chart reads a plain ID. The other views expect form fields.
    const form = 'c_mmbDevId=' + encodeURIComponent(id) + '&c_appver=4.8.3.1';
    const store = $persistentStore;
    if (store.read('慢慢买CK') === id && store.read('manmanbuy_val') === form) return;
    if (!store.write(id, '慢慢买CK') || !store.write(form, 'manmanbuy_val')) {
      notify('本机存储失败，请检查 Surge 脚本设置');
      return;
    }
    notify('初始化成功，请打开京东商品的图文详情');
  } catch (_) {
    notify('初始化失败，请检查慢慢买版本并重试');
  } finally {
    $done({});
  }
})();
