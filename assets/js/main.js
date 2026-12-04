/* Indian Pest Guard — v2.2.0 */
(function () {
  "use strict";
  var WA = (window.IPG && window.IPG.wa) || "918108104623";
  var burger = document.querySelector(".burger"), nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    burger.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-' + (open ? "close" : "menu") + '"/></svg>';
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger && nav) {
    burger.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a") && nav.classList.contains("open")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); } });
    window.matchMedia("(min-width:900px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }
  // services dropdown toggle (touch + keyboard)
  var ddb = document.querySelector(".dd-btn"), ddm = document.querySelector(".dd-menu");
  if (ddb && ddm) ddb.addEventListener("click", function () {
    var o = ddm.classList.toggle("open"); ddb.setAttribute("aria-expanded", o);
  });

  // reviews carousel arrows
  var revs = document.getElementById("revs");
  document.querySelectorAll(".arr").forEach(function (b) {
    b.addEventListener("click", function () {
      var card = revs.querySelector(".rev");
      revs.scrollBy({ left: (+b.dataset.dir) * (card.offsetWidth + 14), behavior: "smooth" });
    });
  });

  // contact form -> WhatsApp
  var form = document.getElementById("bookForm");
  if (form) {
    var q = new URLSearchParams(location.search).get("service");
    if (q && form.elements.service.querySelector('[value="' + q + '"]')) form.elements.service.value = q;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, err = document.getElementById("formErr");
      var need = [["name", "your name"], ["phone", "your phone number"], ["city", "your city"], ["property", "your property or society"]].filter(function (p) { return !f[p[0]].value.trim(); });
      if (need.length) { err.hidden = false; err.textContent = "Please enter " + need.map(function (p) { return p[1]; }).join(", ") + "."; f[need[0][0]].focus(); return; }
      if (f.phone.value.replace(/\D/g, "").length < 10) { err.hidden = false; err.textContent = "Enter a mobile number with at least 10 digits."; f.phone.focus(); return; }
      err.hidden = true;
      var svc = f.service.options[f.service.selectedIndex].text;
      var msg = "Hi Indian Pest Guard, I'd like to book a service.\n\nName: " + f.name.value.trim() + "\nPhone: " + f.phone.value.trim() + "\nCity: " + f.city.value.trim() + "\nProperty / Society: " + f.property.value.trim() + "\nService: " + svc + (f.notes.value.trim() ? "\n\nNotes: " + f.notes.value.trim() : "");
      var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
      var w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
    });
  }

  // home: quick call-back form -> WhatsApp
  var cb = document.getElementById("callbackForm");
  if (cb) cb.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = cb.elements, err = document.getElementById("cbErr");
    if (!f.name.value.trim()) { err.hidden = false; err.textContent = "Please enter your name."; f.name.focus(); return; }
    if (f.phone.value.replace(/\D/g, "").length < 10) { err.hidden = false; err.textContent = "Enter a mobile number with at least 10 digits."; f.phone.focus(); return; }
    err.hidden = true;
    var svc = f.service.options[f.service.selectedIndex].text;
    var msg = "Hi Indian Pest Guard, please call me back.\n\nName: " + f.name.value.trim() + "\nPhone: " + f.phone.value.trim() + "\nService: " + svc;
    var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
    var w = window.open(url, "_blank", "noopener");
    if (!w) location.href = url;
  });
})();
