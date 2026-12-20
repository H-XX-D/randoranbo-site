(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  /* menu */
  var burger = document.querySelector(".burger"), menu = document.getElementById("menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burger.focus(); }
    });
  }
  /* hero video: off for reduced motion, a pause button otherwise, paused while off screen */
  var hv = document.getElementById("herovid"), hb = document.getElementById("herobtn");
  if (hv && hb) {
    var userPaused = false;
    function setBtn(playing) {
      hb.textContent = playing ? "Pause video" : "Play video";
      hb.setAttribute("aria-label", playing ? "Pause the background video" : "Play the background video");
      hb.setAttribute("aria-pressed", playing ? "false" : "true");
    }
    function play() { var p = hv.play(); if (p && p.catch) p.catch(function () { setBtn(false); }); setBtn(true); }
    function pause() { hv.pause(); setBtn(false); }
    if (reduce.matches) { userPaused = true; setBtn(false); } else { play(); }
    hb.addEventListener("click", function () { if (hv.paused) { userPaused = false; play(); } else { userPaused = true; pause(); } });
    reduce.addEventListener && reduce.addEventListener("change", function () { if (reduce.matches) { userPaused = true; pause(); } });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (!en.isIntersecting) hv.pause(); else if (!userPaused && !reduce.matches) play(); });
      }, { threshold: 0.05 }).observe(hv);
    }
  }
  /* viewer dialog for map clips and screenshots */
  var dlg = document.getElementById("dlg"), body = document.getElementById("dlgbody"), cap = document.getElementById("dlgcap");
  var opener = null, shots = [].slice.call(document.querySelectorAll("a.shot")), idx = -1;
  function clear() { var v = body.querySelector("video"); if (v) { v.pause(); v.removeAttribute("src"); v.load(); } body.innerHTML = ""; }
  function showShot(i) {
    idx = (i + shots.length) % shots.length; var a = shots[idx];
    clear(); var im = new Image(); im.src = a.getAttribute("href"); im.alt = a.dataset.alt || ""; body.appendChild(im); cap.textContent = a.dataset.alt || "";
  }
  function openDlg(trigger) { opener = trigger; if (!dlg.open) dlg.showModal(); dlg.querySelector(".close").focus(); }
  if (dlg && dlg.showModal) {
    shots.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); showShot(i); openDlg(a); }); });
    [].forEach.call(document.querySelectorAll("button.play"), function (b) {
      b.addEventListener("click", function () {
        clear(); var v = document.createElement("video"); v.controls = true; v.playsInline = true; v.src = b.dataset.video; v.setAttribute("aria-label", b.dataset.title + " clip");
        body.appendChild(v); cap.textContent = b.dataset.title; idx = -1; openDlg(b); if (!reduce.matches) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
    });
    dlg.querySelector(".close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { clear(); idx = -1; if (opener) opener.focus(); });
    dlg.addEventListener("keydown", function (e) {
      if (idx < 0) return;
      if (e.key === "ArrowRight") { showShot(idx + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { showShot(idx - 1); e.preventDefault(); }
    });
  }
})();
