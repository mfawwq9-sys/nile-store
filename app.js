// NileStore v5.4 (v54) - بانر الهيرو مرة واحدة ولقطات واجهات مختلفة
(function () {
  var FALLBACK = {
    version: "v5.4",
    downloadUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/apks/seed/nilestore-v5.4-final5.apk",
    size: "4.51MB",
    iconUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/icons/seed/nilestore-v4.8-icon.png",
    bannerUrl: "https://dwdtgngyhpcdsxtrbthn.supabase.co/storage/v1/object/public/app-media/seed/nilestore-v4.8-banner.jpg",
    minAndroid: "أندرويد"
  };
  var c = Object.assign({}, FALLBACK, window.NILESTORE || {});
  // تثبيت v5.4 حتى لا تعيد بيانات قديمة الصفحة إلى v4.8
  c.version = FALLBACK.version;
  c.downloadUrl = FALLBACK.downloadUrl;
  c.size = FALLBACK.size;
  c.iconUrl = FALLBACK.iconUrl;
  c.bannerUrl = FALLBACK.bannerUrl;
  function apply(info) {
    document.querySelectorAll("[data-download], #downloadBtn").forEach(function (a) { a.href = info.downloadUrl; });
    document.querySelectorAll("[data-version]").forEach(function (el) { el.textContent = info.version; });
    document.querySelectorAll("[data-size]").forEach(function (el) { el.textContent = info.size; });
    document.querySelectorAll("[data-icon]").forEach(function (img) { img.src = info.iconUrl; });
    // البانر للهيرو فقط: عنصر واحد، ولا يستخدم في قسم اللقطات أبدا
    var banners = document.querySelectorAll("[data-banner], .banner");
    banners.forEach(function (img, i) { if (i === 0) { img.src = info.bannerUrl; } else { img.remove(); } });
    document.querySelectorAll("[data-screenshot]").forEach(function (img) {
      if (img.src && img.src.indexOf("banner") !== -1) { img.remove(); }
    });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", function () { apply(c); }); } else { apply(c); }
})();
