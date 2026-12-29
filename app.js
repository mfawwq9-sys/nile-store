  (function () {
    var c = window.NILESTORE || {};

    function applyDownload(info) {
      if (!info) return;
      document.querySelectorAll("[data-download]").forEach(function (a) {
        if (info.downloadUrl) a.href = info.downloadUrl;
      });
      document.querySelectorAll("[data-version]").forEach(function (el) {
        if (info.version) el.textContent = info.version;
      });
      document.querySelectorAll("[data-size]").forEach(function (el) {
        if (info.size) el.textContent = info.size;
      });
      document.querySelectorAll("[data-min-android]").forEach(function (el) {
        if (info.minAndroid) el.textContent = info.minAndroid;
      });
    }

    function formatSize(bytes) {
      var n = Number(bytes);
      if (!isFinite(n) || n <= 0) return "";
      if (n < 1024 * 1024) return "حوالي " + Math.round(n / 1024) + " كيلوبايت";
      var mb = n / (1024 * 1024);
      return (n/1000000).toFixed(2) + "MB";
    }

    function publicApkUrl(path) {
      if (!path || typeof path !== "string") return "";
      if (/^https:\/\//i.test(path)) {
        try {
          var u = new URL(path);
          var allowed = [
            "dwdtgngyhpcdsxtrbthn.supabase.co",
            "nile-store-1qk.pages.dev"
          ];
          if (u.protocol !== "https:" || allowed.indexOf(u.hostname) === -1 ||
              !/\.apk$/i.test(u.pathname)) return "";
          return u.href;
        } catch (e) { return ""; }
      }
      var clean = path.replace(/^\/+/, "").replace(/^apks\//, "");
      if (!/\.apk$/i.test(clean) || clean.indexOf("..") !== -1) return "";
      return c.supabaseUrl.replace(/\/+$/, "") +
        "/storage/v1/object/public/apks/" +
        clean.split("/").map(encodeURIComponent).join("/");
    }

    // fallback فوري: الزر يعمل حتى قبل اكتمال الجلب أو لو فشل.
    applyDownload(c);

    if (!window.fetch || !c.supabaseUrl || !c.supabaseAnonKey || !c.packageName) return;

    var query = "/rest/v1/apps?status=eq.approved" +
      "&package_name=eq." + encodeURIComponent(c.packageName) +
      "&select=package_name,app_versions(version_name,version_code,apk_path,size_bytes,is_current)" +
      "&limit=1";
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 6000) : null;

    fetch(c.supabaseUrl.replace(/\/+$/, "") + query, {
      headers: {
        apikey: c.supabaseAnonKey,
        Authorization: "Bearer " + c.supabaseAnonKey
      },
      signal: controller ? controller.signal : undefined,
      cache: "no-store"
    }).then(function (res) {
      if (!res.ok) throw new Error("catalog " + res.status);
      return res.json();
    }).then(function (rows) {
      var app = Array.isArray(rows) ? rows[0] : null;
      var versions = app && Array.isArray(app.app_versions) ? app.app_versions : [];
      var current = versions.filter(function (v) { return v && v.is_current; })[0] ||
        versions.slice().sort(function (a, b) {
          return Number(b.version_code || 0) - Number(a.version_code || 0);
        })[0];
      if (!current) return;
      // لا ترجع لنسخة أقدم من النسخة المعتمدة في الصفحة.
      if (Number(c.versionCode || 0) > Number(current.version_code || 0)) return;
      var url = publicApkUrl(current.apk_path);
      if (!url) return;
      var name = String(current.version_name || "").trim();
      applyDownload({
        downloadUrl: url,
        version: name ? (/^v/i.test(name) ? name : "v" + name) : c.version,
        size: formatSize(current.size_bytes) || c.size
      });
    }).catch(function () {
      // يبقى fallback الحالي كما هو دون رسائل تقنية للزائر.
    }).finally(function () {
      if (timer) clearTimeout(timer);
    });
  })();
