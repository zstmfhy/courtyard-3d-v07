async function loadScript(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = reject;
    document.head.append(tag);
  });
}
async function openModel() {
  const status = document.getElementById('floorname');
  const fragment = location.hash.slice(1);
  if (!/^[a-zA-Z0-9_-]{22}$/.test(fragment)) {
    status.textContent = '请使用朋友分享的完整链接打开。';
    return;
  }
  try {
    const rawKey = Uint8Array.from(atob(fragment.replace(/-/g,'+').replace(/_/g,'/')+'=='), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
    const response = await fetch('model.bin');
    if (!response.ok) throw Error('model unavailable');
    const payload = new Uint8Array(await response.arrayBuffer());
    const json = await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.slice(0,12)},key,payload.slice(12));
    window.SCENE = JSON.parse(new TextDecoder().decode(json));
  } catch {
    status.textContent = '模型暂未载入，请检查网络并重新点开完整链接。';
    return;
  }
  try {
    await loadScript('vendor.js');
    await loadScript('viewer.js');
    if (!window.APP_READY) throw Error('renderer unavailable');
  } catch {
    status.textContent = '3D 画面未能启动。请用手机自带浏览器打开，并允许 WebGL。';
  }
}
openModel();
