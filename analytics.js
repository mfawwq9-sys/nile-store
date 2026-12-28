// عدّاد زيارات وتنزيلات خفيف يحترم الخصوصية:
// يرسل نوع الحدث فقط (زيارة صفحة / ضغطة تنزيل) إلى عدّاد يومي مجمّع،
// دون أي بيانات شخصية أو كوكيز تتبع. كل حدث يُحسب مرة واحدة في جلسة
// المتصفح حتى لا تتضخم الأرقام بإعادة التحميل أو الضغط المتكرر.
(function () {
  var c = window.NILESTORE || {};
  if (!window.fetch || !c.supabaseUrl || !c.supabaseAnonKey) return;

  function oncePerSession(key) {
    try {
      if (window.sessionStorage.getItem(key)) return false;
      window.sessionStorage.setItem(key, "1");
      return true;
    } catch (e) {
      return true; // التخزين محجوب: نحسب الحدث مرة واحدة لهذه الصفحة
    }
  }

  function track(eventName) {
    try {
      fetch(c.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/track_site_event", {
        method: "POST",
        headers: {
          apikey: c.supabaseAnonKey,
          Authorization: "Bearer " + c.supabaseAnonKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ p_event: eventName }),
        keepalive: true,
        cache: "no-store"
      }).catch(function () { /* العدّاد لا يعطّل الصفحة أبداً */ });
    } catch (e) { /* تجاهل */ }
  }

  if (oncePerSession("nilestore_page_view")) track("page_view");

  document.querySelectorAll("[data-download]").forEach(function (a) {
    a.addEventListener("click", function () {
      if (oncePerSession("nilestore_download_click")) track("download_click");
    });
  });
})();
