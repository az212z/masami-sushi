/* ===================================================================
   مسامي سوشي - main.js  (vanilla, guarded, reduced-motion aware)
   ================================================================= */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none)").matches;

  /* ---------- Preloader (always resolves) ---------- */
  function hidePreloader() {
    var pre = document.getElementById("preloader");
    if (!pre) return;
    pre.classList.add("hide");
    setTimeout(function () { pre.style.display = "none"; }, 650);
  }
  window.addEventListener("load", function () { setTimeout(hidePreloader, reduce ? 0 : 500); });
  setTimeout(hidePreloader, 1200); // safety fallback

  document.addEventListener("DOMContentLoaded", function () {
    /* ---------- Year ---------- */
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();

    /* ---------- Header scroll state ---------- */
    var header = document.getElementById("header");
    function onScroll() {
      if (header) header.classList.toggle("scrolled", window.scrollY > 30);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- Mobile menu ---------- */
    var burger = document.getElementById("burger");
    var menu = document.getElementById("mobileMenu");
    var mmClose = document.getElementById("mmClose");
    function openMenu() {
      if (!menu) return;
      menu.classList.add("open");
      if (burger) burger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    function closeMenu() {
      if (!menu) return;
      menu.classList.remove("open");
      if (burger) burger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
    if (burger) burger.addEventListener("click", openMenu);
    if (mmClose) mmClose.addEventListener("click", closeMenu);
    if (menu) menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

    /* ---------- Scroll reveal (IntersectionObserver + fallback) ---------- */
    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }

    /* ---------- Signature: nigiri glide + soy ripple ---------- */
    var sig = document.getElementById("signature");
    if (sig && !reduce) {
      var startSig = function () {
        var pieces = sig.querySelectorAll(".nigiri");
        pieces.forEach(function (p, i) {
          setTimeout(function () { p.classList.add("in"); }, 700 + i * 260);
        });
        var ripple = sig.querySelector(".soy-ripple");
        if (ripple) setTimeout(function () { ripple.classList.add("go"); }, 1700);
      };
      if ("IntersectionObserver" in window) {
        var sio = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { startSig(); sio.disconnect(); }
        }, { threshold: 0.3 });
        sio.observe(sig);
      } else { startSig(); }
    } else if (sig) {
      sig.querySelectorAll(".nigiri").forEach(function (p) { p.classList.add("in"); });
    }

    /* ---------- Hero parallax (pointer, capped, off touch) ---------- */
    if (!reduce && !isTouch) {
      var layers = document.querySelectorAll("[data-parallax]");
      var raf = null, tx = 0, ty = 0;
      window.addEventListener("mousemove", function (e) {
        var cx = (e.clientX / window.innerWidth - 0.5);
        var cy = (e.clientY / window.innerHeight - 0.5);
        tx = cx; ty = cy;
        if (!raf) raf = requestAnimationFrame(applyParallax);
      }, { passive: true });
      function applyParallax() {
        layers.forEach(function (l) {
          var f = parseFloat(l.getAttribute("data-parallax")) || 0;
          var mx = Math.max(-12, Math.min(12, tx * f * 300));
          var my = Math.max(-12, Math.min(12, ty * f * 300));
          l.style.transform = "translate(" + mx + "px," + my + "px)";
        });
        raf = null;
      }
    }

    /* ---------- Count-up ---------- */
    var counters = document.querySelectorAll("[data-count]");
    function animateCount(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var isFloat = target % 1 !== 0;
      if (reduce) { el.textContent = isFloat ? target.toFixed(1) : Math.round(target).toLocaleString("ar-EG"); return; }
      var dur = 1100, t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = target * eased;
        el.textContent = isFloat ? val.toFixed(1) : Math.round(val).toLocaleString("ar-EG");
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = isFloat ? target.toFixed(1) : Math.round(target).toLocaleString("ar-EG");
      }
      requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cio.observe(c); });
    } else {
      counters.forEach(animateCount);
    }

    /* ---------- Magnetic buttons (pointer, off touch) ---------- */
    if (!reduce && !isTouch) {
      document.querySelectorAll(".btn-primary, .fab").forEach(function (btn) {
        btn.addEventListener("mousemove", function (e) {
          var r = btn.getBoundingClientRect();
          var mx = (e.clientX - r.left - r.width / 2) * 0.18;
          var my = (e.clientY - r.top - r.height / 2) * 0.18;
          btn.style.transform = "translate(" + mx + "px," + my + "px)";
        });
        btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
      });
    }

    /* ---------- Lightbox ---------- */
    var lb = document.getElementById("lightbox");
    var lbImg = document.getElementById("lbImg");
    var figs = Array.prototype.slice.call(document.querySelectorAll("#gallery-grid figure img"));
    var current = 0;
    function showLb(i) {
      current = (i + figs.length) % figs.length;
      var im = figs[current];
      lbImg.src = im.src; lbImg.alt = im.alt;
      lb.classList.add("open"); document.body.style.overflow = "hidden";
    }
    function closeLb() { lb.classList.remove("open"); document.body.style.overflow = ""; }
    figs.forEach(function (im, i) {
      im.parentElement.addEventListener("click", function () { showLb(i); });
      im.parentElement.setAttribute("tabindex", "0");
      im.parentElement.setAttribute("role", "button");
      im.parentElement.setAttribute("aria-label", "تكبير الصورة");
      im.parentElement.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showLb(i); }
      });
    });
    var lbClose = document.getElementById("lbClose");
    var lbPrev = document.getElementById("lbPrev");
    var lbNext = document.getElementById("lbNext");
    if (lbClose) lbClose.addEventListener("click", closeLb);
    if (lbPrev) lbPrev.addEventListener("click", function () { showLb(current - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { showLb(current + 1); });
    if (lb) lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb || !lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") showLb(current - 1); // RTL: right = prev
      if (e.key === "ArrowLeft") showLb(current + 1);
    });

    /* ---------- Reservation form (demo: validate + summary + localStorage + toast) ---------- */
    var form = document.getElementById("reserveForm");
    var toast = document.getElementById("toast");
    var summary = document.getElementById("summary");

    function setError(field, on) { field.classList.toggle("invalid", on); }
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = true;
        var name = form.name, phone = form.phone, guests = form.guests, date = form.date, time = form.time;

        [name, guests, date, time].forEach(function (inp) {
          var f = inp.closest(".field");
          var ok = inp.value.trim() !== "";
          setError(f, !ok); if (!ok) valid = false;
        });
        var phoneOk = /^0\d{9}$/.test(phone.value.replace(/\s|-/g, ""));
        setError(phone.closest(".field"), !phoneOk); if (!phoneOk) valid = false;

        if (!valid) {
          var firstErr = form.querySelector(".field.invalid input, .field.invalid select");
          if (firstErr) firstErr.focus();
          return;
        }

        var data = {
          name: name.value.trim(), phone: phone.value.trim(), guests: guests.value,
          date: date.value, time: time.value, notes: form.notes.value.trim(),
          ts: new Date().toISOString()
        };
        try {
          var all = JSON.parse(localStorage.getItem("masami_reservations") || "[]");
          all.push(data); localStorage.setItem("masami_reservations", JSON.stringify(all));
        } catch (err) {}

        if (summary) {
          summary.innerHTML = "<b>ملخّص حجزك:</b><br>" +
            "الاسم: " + data.name + " · الجوال: " + data.phone + "<br>" +
            "الضيوف: " + data.guests + " · التاريخ: " + data.date + " الساعة " + data.time +
            (data.notes ? "<br>ملاحظات: " + data.notes : "") +
            "<br><small>هذا تأكيد تجريبي · للحجز الفعلي اتصل على 920004464.</small>";
          summary.classList.add("show");
        }
        if (toast) {
          toast.classList.add("show");
          setTimeout(function () { toast.classList.remove("show"); }, 4500);
        }
        form.reset();
      });
    }
  });
})();
