(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var PHOTOS = window.SITE_PHOTOS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------
     Photos : charge l'image, sinon visuel de remplacement
     --------------------------------------------------------- */
  function getPath(obj, path) {
    return path.split(".").reduce(function (o, k) { return o ? o[k] : undefined; }, obj);
  }
  function applyPhoto(el, src) {
    el.classList.add("ph");
    if (!src) return;
    var img = new Image();
    img.onload = function () {
      el.style.backgroundImage = "url('" + src + "')";
      el.classList.remove("ph");
      el.dataset.loaded = "1";
    };
    img.src = src;
  }
  $$("[data-photo]").forEach(function (el) { applyPhoto(el, getPath(PHOTOS, el.dataset.photo)); });

  /* ---------------------------------------------------------
     Notifications (toasts)
     --------------------------------------------------------- */
  var toaster = $("#toaster");
  function toast(msg, type) {
    if (!toaster || !msg) return;
    var li = document.createElement("li");
    li.className = "toast" + (type ? " toast-" + type : "");
    li.textContent = msg;
    toaster.appendChild(li);
    requestAnimationFrame(function () { requestAnimationFrame(function () { li.classList.add("show"); }); });
    setTimeout(function () {
      li.classList.remove("show");
      setTimeout(function () { li.remove(); }, 500);
    }, 3200);
  }
  window.lsToast = toast;

  /* ---------------------------------------------------------
     Pastille glissante (filtres + barre d'onglets)
     --------------------------------------------------------- */
  function movePill(pill, target, instant) {
    if (!pill || !target) return;
    if (instant) pill.style.transition = "none";
    pill.style.width = target.offsetWidth + "px";
    pill.style.transform = "translateX(" + target.offsetLeft + "px)";
    if (instant) { void pill.offsetWidth; pill.style.transition = ""; }
  }

  /* ---------------------------------------------------------
     Galerie (carrousel) + filtres + visionneuse
     --------------------------------------------------------- */
  var gallery = $("#gallery");
  var items = (PHOTOS.gallery || []).map(function (p, i) {
    var b = document.createElement("button");
    b.className = "g-item";
    b.dataset.cat = p.cat;
    b.dataset.index = i;
    b.setAttribute("aria-label", p.alt || "Photo");
    var img = document.createElement("span");
    img.className = "g-img";
    applyPhoto(img, p.src);
    var cap = document.createElement("span");
    cap.className = "g-cap";
    cap.textContent = p.alt || "";
    b.appendChild(img); b.appendChild(cap);
    gallery.appendChild(b);
    return b;
  });
  function visibleItems() { return items.filter(function (i) { return !i.classList.contains("hide"); }); }

  var segs = $$(".seg"), segPill = $(".seg-pill");
  segs.forEach(function (seg) {
    seg.addEventListener("click", function () {
      segs.forEach(function (s) { s.classList.remove("active"); s.setAttribute("aria-selected", "false"); });
      seg.classList.add("active"); seg.setAttribute("aria-selected", "true");
      movePill(segPill, seg);
      var f = seg.dataset.filter;
      items.forEach(function (it) { it.classList.toggle("hide", f !== "all" && it.dataset.cat !== f); });
      gallery.scrollTo({ left: 0, behavior: "smooth" });
    });
  });

  function carStep(d) {
    var first = visibleItems()[0];
    var w = first ? first.offsetWidth + 16 : 300;
    gallery.scrollBy({ left: d * w, behavior: "smooth" });
  }
  $("#car-prev").addEventListener("click", function () { carStep(-1); });
  $("#car-next").addEventListener("click", function () { carStep(1); });
  gallery.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); carStep(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); carStep(1); }
  });

  var lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), current = 0;
  function showLb(item) {
    var p = PHOTOS.gallery[+item.dataset.index];
    current = visibleItems().indexOf(item);
    if (item.firstChild.dataset.loaded) {
      lbImg.src = p.src; lbImg.className = "";
    } else {
      lbImg.removeAttribute("src"); lbImg.className = "ph ph-big";
    }
    lbImg.alt = p.alt || "";
    lbCap.textContent = p.alt || "";
    if (lb.hidden) {
      lb.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { lb.classList.add("open"); }); });
      document.body.style.overflow = "hidden";
    }
  }
  function closeLb() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(function () { lb.hidden = true; }, 280);
  }
  function step(d) {
    var v = visibleItems(); if (!v.length) return;
    showLb(v[(current + d + v.length) % v.length]);
  }
  items.forEach(function (it) { it.addEventListener("click", function () { showLb(it); }); });
  $(".lb-close").addEventListener("click", closeLb);
  $(".lb-prev").addEventListener("click", function () { step(-1); });
  $(".lb-next").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-fig")) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    tx = null;
  });

  /* ---------------------------------------------------------
     En-tête, image d'accueil, onglet actif, apparitions, compteurs
     --------------------------------------------------------- */
  var topbar = $("#topbar");
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Ouverture cinéma : une seule fois par visite, jamais au retour d'un paiement
  var INTRO_KEY = "ls_intro_seen", seen = false;
  try { seen = !!sessionStorage.getItem(INTRO_KEY); sessionStorage.setItem(INTRO_KEY, "1"); } catch (_) {}
  if (seen || reduce || location.search.indexOf("status=") !== -1 || (location.hash && location.hash !== "#accueil")) {
    document.body.classList.add("no-intro");
  } else {
    setTimeout(function () { var it = $("#intro"); if (it) it.remove(); }, 3400);
  }

  // Scènes : l'image s'éclaire et se recadre au fil du défilement
  var scenes = $$(".scene");
  function updateScenes() {
    if (reduce) return;
    var vh = window.innerHeight;
    scenes.forEach(function (sc) {
      var r = sc.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 1.1)));
      sc.style.setProperty("--p", p.toFixed(3));
    });
  }

  var ticking = false;
  function onScroll() {
    topbar.classList.toggle("scrolled", window.scrollY > 10);
    updateScenes();
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  var tabs = $$(".tab"), tabPill = $(".tab-pill");
  function setTab(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("href") === "#" + id;
      t.classList.toggle("active", on);
      if (on) movePill(tabPill, t);
    });
  }
  function resetPills() {
    movePill(segPill, $(".seg.active"), true);
    movePill(tabPill, $(".tab.active"), true);
  }
  window.addEventListener("resize", resetPills);
  resetPills();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resetPills);

  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setTab(en.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["accueil", "missions", "galerie", "soutenir", "contact"].forEach(function (id) {
      var s = document.getElementById(id); if (s) secObs.observe(s);
    });

    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    $$(".reveal").forEach(function (el) { revObs.observe(el); });

    var cntObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cntObs.unobserve(en.target);
        var el = en.target, end = +el.dataset.count, t0 = null;
        if (reduce) { el.textContent = end; return; }
        function tick(t) {
          if (!t0) t0 = t;
          var k = Math.min((t - t0) / 1600, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
          if (k < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    });
    $$("[data-count]").forEach(function (el) { cntObs.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
    $$("[data-count]").forEach(function (el) { el.textContent = el.dataset.count; });
  }

  /* ---------------------------------------------------------
     Contact
     --------------------------------------------------------- */
  var c = CFG.contact || {};
  if ($("#c-whatsapp")) $("#c-whatsapp").href = "https://wa.me/" + (c.whatsapp || "");
  $("#c-phone").href = "tel:" + (c.phone || "");
  $("#c-email").href = "mailto:" + (c.email || "");
  $("#year").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Paiement Monetbil  →  bouton Koltobox
     --------------------------------------------------------- */
  var MB = CFG.monetbil || {};
  var KB = CFG.koltobox || {};
  var PENDING_KEY = "ls_monetbil_pending";
  var PAID_KEY = "ls_monetbil_paid";

  var payStep = $("#pay-step"), kbStep = $("#koltobox-step"), verifyStep = $("#verify-step");
  var amountsBox = $("#amounts"), custom = $("#custom-amount"), errBox = $("#pay-error");
  var selected = null;

  var fmt = function (n) { return n.toLocaleString("fr-FR"); };

  (MB.amounts || []).forEach(function (a, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "amount" + (i === 1 ? " selected" : "");
    b.setAttribute("aria-pressed", i === 1 ? "true" : "false");
    b.innerHTML = fmt(a) + "<small>FCFA</small>";
    b.addEventListener("click", function () {
      $$(".amount").forEach(function (x) { x.classList.remove("selected"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("selected"); b.setAttribute("aria-pressed", "true");
      selected = a; custom.value = "";
    });
    if (i === 1) selected = a;
    amountsBox.appendChild(b);
  });
  custom.addEventListener("input", function () {
    $$(".amount").forEach(function (x) { x.classList.remove("selected"); x.setAttribute("aria-pressed", "false"); });
    selected = parseInt(custom.value, 10) || null;
  });

  function showError(msg) {
    errBox.textContent = msg; errBox.hidden = !msg;
    if (msg) toast(msg, "error");
  }

  function showKoltobox() {
    var btn = $("#koltobox-btn");
    btn.href = KB.url || "#";
    btn.textContent = KB.label || "Koltobox";
    payStep.hidden = true; verifyStep.hidden = true; kbStep.hidden = false;
  }

  $("#monetbil-form").addEventListener("submit", function (e) {
    showError("");
    if (!MB.serviceKey || /VOTRE_/.test(MB.serviceKey)) {
      e.preventDefault();
      showError("Paiement bientôt disponible (clé Monetbil à configurer).");
      return;
    }
    if (!selected || selected < 100) {
      e.preventDefault();
      showError("Choisissez un montant (minimum 100 FCFA).");
      return;
    }
    var ref = "LS-" + Date.now().toString(36).toUpperCase();
    var ret = location.origin + location.pathname + "?mb_return=1#soutenir";
    this.action = (MB.widgetUrl || "https://api.monetbil.com/widget/v2.1/") + MB.serviceKey;
    $("#mb-amount").value = selected;
    $("#mb-item-ref").value = MB.itemRef || "don";
    $("#mb-payment-ref").value = ref;
    $("#mb-return-url").value = ret;
    try { localStorage.setItem(PENDING_KEY, JSON.stringify({ ref: ref, amount: selected, t: Date.now() })); } catch (_) {}
  });

  function cleanUrl() {
    if (history.replaceState) history.replaceState(null, "", location.pathname + "#soutenir");
  }

  function handleReturn() {
    var q = new URLSearchParams(location.search);
    var paid = null;
    try { paid = sessionStorage.getItem(PAID_KEY); } catch (_) {}

    // Déjà payé pendant cette session de navigation
    if (!q.has("status") && paid) { showKoltobox(); return; }
    if (!q.has("status")) return;

    var status = (q.get("status") || "").toLowerCase();
    var pending = null;
    try { pending = JSON.parse(localStorage.getItem(PENDING_KEY) || "null"); } catch (_) {}
    var txId = q.get("transaction_id") || q.get("transactionId") || "";
    var ref = q.get("payment_ref") || (pending && pending.ref) || "";

    cleanUrl();
    document.getElementById("soutenir").scrollIntoView();

    if (status !== "success") {
      showError(status === "cancelled"
        ? "Paiement annulé. Vous pouvez réessayer."
        : "Le paiement n'a pas abouti. Vous pouvez réessayer.");
      return;
    }
    // Le paiement doit avoir été lancé depuis ce navigateur
    if (!pending || (q.get("payment_ref") && q.get("payment_ref") !== pending.ref)) {
      showError("Paiement introuvable. Contactez-nous si vous avez été débité.");
      return;
    }

    function success() {
      try { localStorage.removeItem(PENDING_KEY); sessionStorage.setItem(PAID_KEY, ref || "1"); } catch (_) {}
      showKoltobox();
      toast("Paiement confirmé. Merci !", "success");
    }

    if (!MB.verifyUrl) { success(); return; }

    // Vérification côté serveur (recommandée)
    payStep.hidden = true; verifyStep.hidden = false;
    fetch(MB.verifyUrl + "?transaction_id=" + encodeURIComponent(txId) + "&payment_ref=" + encodeURIComponent(ref))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.verified) { success(); return; }
        throw new Error("not verified");
      })
      .catch(function () {
        verifyStep.hidden = true; payStep.hidden = false;
        showError("Paiement non confirmé. Contactez-nous si vous avez été débité.");
      });
  }
  handleReturn();
})();

/* ---------- Copier le numéro Mobile Money ---------- */
(function () {
  var btn = document.getElementById("momo-copy");
  var msg = document.getElementById("momo-copied");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var num = btn.getAttribute("data-number");
    var done = function () {
      if (window.lsToast) { msg.textContent = ""; window.lsToast("Numéro copié : " + num, "success"); }
      else msg.textContent = "Numéro copié : " + num;
    };
    var fail = function () { msg.textContent = num; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(num).then(done, fail);
    } else {
      var t = document.createElement("textarea"); t.value = num; document.body.appendChild(t);
      t.select(); try { document.execCommand("copy"); done(); } catch (e) { fail(); }
      document.body.removeChild(t);
    }
  });
})();
