// NileStore v4.8 falcon — black/emerald
(function () {
  var FALLBACK = {
    version: "v4.8",
    downloadUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/apks/seed/nilestore-v4.8-falcon.apk",
    size: "4.72MB",
    iconUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/icons/seed/nilestore-v4.8-icon.png",
    bannerUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/app-media/seed/nilestore-v4.8-banner.jpg",
    screenshotUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/app-media/seed/nilestore-v4.8-banner.jpg",
    minAndroid: "أندرويد 7.0 فأحدث"
  };
  var c = Object.assign({}, FALLBACK, window.NILESTORE || {});
  // Pin v4.8 media/download so stale remote rows cannot downgrade the page.
  c.version = FALLBACK.version;
  c.downloadUrl = FALLBACK.downloadUrl;
  c.size = FALLBACK.size;
  c.iconUrl = FALLBACK.iconUrl;
  c.bannerUrl = FALLBACK.bannerUrl;
  c.screenshotUrl = FALLBACK.screenshotUrl;

  function setText(id, text) { var el = document.getElementById(id); if (el && text) el.textContent = text; }
  function apply(info) {
    if (!info) return;
    document.querySelectorAll("[data-download], #dlBtn, #dlBtn2, #stickyDl").forEach(function (a) { if (info.downloadUrl) a.href = info.downloadUrl; });
    document.querySelectorAll("[data-version]").forEach(function (el) { if (info.version) el.textContent = info.version; });
    document.querySelectorAll("[data-size]").forEach(function (el) { if (info.size) el.textContent = info.size; });
    document.querySelectorAll("[data-min-android]").forEach(function (el) { if (info.minAndroid) el.textContent = info.minAndroid; });
    document.querySelectorAll("[data-icon]").forEach(function (img) { if (info.iconUrl) img.src = info.iconUrl; });
    document.querySelectorAll("[data-banner]").forEach(function (img) { if (info.bannerUrl) img.src = info.bannerUrl; });
    document.querySelectorAll("[data-screenshot]").forEach(function (img) { if (info.screenshotUrl || info.bannerUrl) img.src = info.screenshotUrl || info.bannerUrl; });
    var fav = document.querySelector('link[rel="icon"]');
    if (fav && info.iconUrl) fav.href = info.iconUrl;
    var og = document.querySelector('meta[property="og:image"]');
    if (og && info.bannerUrl) og.setAttribute("content", info.bannerUrl);
    var tw = document.querySelector('meta[name="twitter:image"]');
    if (tw && info.bannerUrl) tw.setAttribute("content", info.bannerUrl);
    setText("versionChip", "الإصدار " + info.version);
    setText("versionMeta", info.version);
    setText("sizeMeta", "الحجم " + info.size);
    setText("stickyMeta", info.version + " • " + info.size);
  }
  apply(c);

  // Refresh from Supabase only if it confirms v4.8 (never downgrade).
  if (c.supabaseUrl && c.supabaseAnonKey && window.fetch) {
    var url = c.supabaseUrl + "/rest/v1/app_versions?select=version_name,download_url,size_bytes,is_current&is_current=eq.true&limit=1";
    fetch(url, { headers: { apikey: c.supabaseAnonKey, Authorization: "Bearer " + c.supabaseAnonKey } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (rows && rows[0] && rows[0].version_name === FALLBACK.version) apply(c);
      })
      .catch(function () {});
  }

  var toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, 3200);
  }
  document.querySelectorAll("#dlBtn, #dlBtn2, #stickyDl, [data-download]").forEach(function (a) {
    a.addEventListener("click", function () { showToast("بدأ تنزيل NileStore v4.8 — تحقق من شريط الإشعارات"); });
  });

  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var data = { title: "NileStore نيل ستور v4.8", text: "نزّل NileStore v4.8 — متجر عربي خفيف (4.72MB)", url: location.href };
      if (navigator.share) { navigator.share(data).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(location.href).then(function () { showToast("تم نسخ رابط الصفحة"); }); }
    });
  }

  document.querySelectorAll(".faq-item button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.parentElement;
      var panel = item.querySelector(".faq-a");
      var open = item.classList.toggle("open");
      if (panel) panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0";
    });
  });

  var sticky = document.getElementById("stickyBar");
  if (sticky) {
    window.addEventListener("scroll", function () {
      sticky.classList.toggle("show", window.scrollY > 520);
    }, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  setText("year", String(new Date().getFullYear()));
})();
