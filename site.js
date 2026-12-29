// عارض لقطات مكبّر + أحدث الأعمال من كتالوج المتجر العام.
// لو تعذّر الجلب، تبقى القوائم الاحتياطية المكتوبة في الصفحة كما هي.
(function () {
  // ---------- عارض اللقطات ----------
  var shots = [
    { src: "assets-site/shot-home.jpg", cap: "الرئيسية" },
    { src: "assets-site/shot-apps.jpg", cap: "التطبيقات" },
    { src: "assets-site/shot-games.jpg", cap: "الألعاب" },
    { src: "assets-site/shot-books.jpg", cap: "الكتب والروايات" }
  ];
  var box = document.getElementById("lightbox");
  var img = document.getElementById("lb-img");
  var cap = document.getElementById("lb-cap");
  var count = document.getElementById("lb-count");
  var idx = 0;

  function show(i) {
    idx = (i + shots.length) % shots.length;
    img.src = shots[idx].src;
    img.alt = shots[idx].cap + " في نيل ستور";
    cap.textContent = shots[idx].cap;
    count.textContent = (idx + 1) + " / " + shots.length;
  }
  function open(i) {
    show(i);
    box.classList.add("open");
    document.body.style.overflow = "hidden";
    document.getElementById("lb-close").focus();
  }
  function close() {
    box.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-shot]").forEach(function (b) {
    b.addEventListener("click", function () { open(Number(b.getAttribute("data-shot")) || 0); });
  });
  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-next").addEventListener("click", function () { show(idx + 1); });
  document.getElementById("lb-prev").addEventListener("click", function () { show(idx - 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx + 1);   // التالي في اتجاه RTL
    else if (e.key === "ArrowRight") show(idx - 1);
  });
  var touchX = null;
  box.addEventListener("touchstart", function (e) {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) < 40) return;
    // سحب لليسار = التالي، سحب لليمين = السابق (RTL)
    show(dx < 0 ? idx + 1 : idx - 1);
  }, { passive: true });

  // ---------- أحدث الأعمال ----------
  var c = window.NILESTORE || {};
  if (!window.fetch || !c.supabaseUrl || !c.supabaseAnonKey) return;

  function priceText(cents) {
    var n = Number(cents || 0);
    if (!isFinite(n) || n <= 0) return "مجاني";
    return Math.round(n / 100).toLocaleString("en-US") + " ج.س";
  }
  function render(type, items) {
    if (!items.length) return; // تبقى القائمة الاحتياطية
    var ul = document.querySelector('[data-latest="' + type + '"]');
    if (!ul) return;
    ul.textContent = "";
    items.slice(0, 4).forEach(function (it) {
      var li = document.createElement("li");
      li.textContent = it.name + " ";
      var m = document.createElement("span");
      m.className = "m";
      m.textContent = "· " + (it.category || "") + " · " + priceText(it.price_cents);
      li.appendChild(m);
      ul.appendChild(li);
    });
  }

  var query = "/rest/v1/apps?status=eq.approved" +
    "&select=name,content_type,is_game,category,price_cents,package_name,created_at" +
    "&order=created_at.desc&limit=30";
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
    if (!Array.isArray(rows)) return;
    var groups = { app: [], game: [], book: [] };
    rows.forEach(function (r) {
      if (!r || !r.name) return;
      if (c.packageName && r.package_name === c.packageName) return; // المتجر نفسه
      var type = r.content_type === "book" ? "book"
        : (r.is_game || r.content_type === "game") ? "game" : "app";
      groups[type].push(r);
    });
    render("app", groups.app);
    render("game", groups.game);
    render("book", groups.book);
  }).catch(function () {
    // تبقى القوائم الاحتياطية دون أي رسالة تقنية للزائر.
  }).finally(function () {
    if (timer) clearTimeout(timer);
  });
})();
