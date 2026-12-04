/* Indian Pest Guard — v1.0.0 */
(function () {
  "use strict";
  var WA = (window.IPG && window.IPG.wa) || "918108104623";
  var KEY = "ipg_estimate", CNT = "ipg_requests";

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };

  // mobile menu
  var burger = document.querySelector(".burger"), nav = document.getElementById("nav");
  if (burger && nav) burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });

  // pricing data
  var PROPS = [
    ["1bhk", "1BHK", 0.75, "res"], ["2bhk", "2BHK", 1, "res"], ["3bhk", "3BHK", 1.3, "res"], ["4bhk", "4BHK", 1.6, "res"], ["villa", "Villa / Bungalow", 2.2, "res"],
    ["shop", "Shop", 0.9, "com"], ["office", "Office", 1.4, "com"], ["school", "School / Institution", 2.6, "com"],
    ["kitchen", "Restaurant / Kitchen", 1.8, "ind"], ["factory", "Factory / Warehouse", 3, "ind"],
    ["society", "Society common areas", 3.5, "soc"]
  ];
  var PESTS = [["cockroach", "Cockroach", 1799], ["rodent", "Rodent", 2199], ["termite", "Termite", 4499], ["mosquito", "Mosquito", 1499], ["bedbug", "Bed bug", 2499], ["disinfection", "Disinfection", 2999]];
  var PLANS = [["one", "One Time", 0, 1], ["quarterly", "Quarterly", 10, 4], ["half", "Half Yearly", 15, 2], ["yearly", "Yearly", 25, 12]];
  var CATS = [["res", "Residential", "Flats, villas, bungalows & societies.", "home", "2bhk"], ["com", "Commercial", "Offices, schools & institutions.", "building", "office"], ["ind", "Industrial", "Facilities, kitchens & hospitality.", "factory", "kitchen"], ["soc", "Societies", "Basements, ducts & common areas.", "society", "society"]];
  var find = function (arr, id) { return arr.filter(function (x) { return x[0] === id; })[0] || arr[0]; };
  var planLabel = function (p) { return p[1] + (p[2] ? " · " + p[2] + "% off" : ""); };

  function calc(s) {
    var pr = find(PROPS, s.prop), pe = find(PESTS, s.pest), pl = find(PLANS, s.plan);
    var per = pe[2] * pr[2] * (1 - pl[2] / 100);
    var visits = pl[3];
    return { per: per, lo: per * 0.85, hi: per * 1.15, visits: visits, pr: pr, pe: pe, pl: pl };
  }
  function summary(s) {
    var c = calc(s);
    return {
      range: inr(c.lo) + " – " + inr(c.hi),
      per: inr(c.per) + " per visit" + (c.visits > 1 ? " · " + c.visits + " visits a year" : ""),
      line1: c.pr[1] + " · " + c.pe[1], line2: planLabel(c.pl), c: c
    };
  }
  function state() {
    var s = store(KEY) || {}; var q = new URLSearchParams(location.search);
    if (q.get("pest")) s.pest = q.get("pest");
    s.prop = find(PROPS, s.prop || "2bhk")[0]; s.pest = find(PESTS, s.pest || "cockroach")[0]; s.plan = find(PLANS, s.plan || "quarterly")[0];
    return s;
  }
  function waLink(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }

  // estimate page
  var propEl = document.getElementById("prop");
  if (propEl) {
    var pestEl = document.getElementById("pest"), planEl = document.getElementById("plan"), chips = document.getElementById("chips"), cats = document.getElementById("cats");
    var s = state();
    PROPS.forEach(function (p) { propEl.add(new Option(p[1], p[0])); });
    PESTS.forEach(function (p) { pestEl.add(new Option(p[1], p[0])); });
    PLANS.forEach(function (p) {
      planEl.add(new Option(planLabel(p), p[0]));
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = planLabel(p); b.dataset.id = p[0]; chips.appendChild(b);
    });
    CATS.forEach(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.className = "cat"; b.dataset.id = c[0]; b.dataset.def = c[4];
      b.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-' + c[3] + '"/></svg><b>' + c[1] + "</b>" + c[2]; cats.appendChild(b);
    });
    var render = function () {
      propEl.value = s.prop; pestEl.value = s.pest; planEl.value = s.plan;
      Array.prototype.forEach.call(chips.children, function (b) { b.setAttribute("aria-pressed", b.dataset.id === s.plan); });
      var cat = find(PROPS, s.prop)[3];
      Array.prototype.forEach.call(cats.children, function (b) { b.setAttribute("aria-pressed", b.dataset.id === cat); });
      var m = summary(s);
      document.getElementById("price").textContent = m.range;
      document.getElementById("per").textContent = m.per;
      document.getElementById("sel").innerHTML = m.line1 + "<br>" + m.line2;
      document.getElementById("bookLink").href = "booking.html";
      document.getElementById("waLink").href = waLink("Hi Indian Pest Guard, I used the estimate calculator:\n" + m.line1 + " · " + m.line2 + "\nEstimate: " + m.range + " (" + m.per + ")\nPlease share the next steps.");
      store(KEY, s);
    };
    propEl.onchange = function () { s.prop = propEl.value; render(); };
    pestEl.onchange = function () { s.pest = pestEl.value; render(); };
    planEl.onchange = function () { s.plan = planEl.value; render(); };
    chips.onclick = function (e) { var b = e.target.closest(".chip"); if (b) { s.plan = b.dataset.id; render(); } };
    cats.onclick = function (e) { var b = e.target.closest(".cat"); if (b) { s.prop = b.dataset.def; render(); } };
    render();
  }

  // booking page
  var form = document.getElementById("bookForm");
  if (form) {
    var q = new URLSearchParams(location.search), st = store(KEY) || {};
    if (q.get("pest")) st.pest = q.get("pest");
    st.prop = find(PROPS, st.prop || "2bhk")[0]; st.pest = find(PESTS, st.pest || "cockroach")[0]; st.plan = find(PLANS, st.plan || "quarterly")[0];
    var m = summary(st);
    document.getElementById("estTag").textContent = "Estimate: " + m.range;
    document.getElementById("selLine").innerHTML = "Selection: <b>" + m.line1.split(" · ").join("</b> · <b>") + "</b> · <b>" + m.line2 + "</b> — sent with your request.";
    var cnt = store(CNT) || 0;
    document.getElementById("savedCount").textContent = cnt + " inspection request" + (cnt === 1 ? "" : "s") + " sent from this device.";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, err = document.getElementById("formErr");
      var missing = ["name", "phone", "city", "property"].filter(function (n) { return !f[n].value.trim(); });
      var digits = f.phone.value.replace(/\D/g, "");
      if (missing.length || digits.length < 10) {
        err.hidden = false;
        err.textContent = missing.length ? "Please fill in: " + missing.join(", ") + "." : "Enter a valid mobile number with at least 10 digits.";
        (missing.length ? f[missing[0]] : f.phone).focus(); return;
      }
      err.hidden = true;
      var msg = "Hi Indian Pest Guard, I'd like to book a free inspection.\n\n" +
        "Name: " + f.name.value.trim() + "\nPhone: " + f.phone.value.trim() + "\nCity: " + f.city.value.trim() +
        "\nSociety / Property: " + f.property.value.trim() +
        "\n\nService: " + m.line1 + "\nPlan: " + m.line2 + "\nEstimate: " + m.range + " (" + m.per + ")" +
        (f.notes.value.trim() ? "\n\nNotes: " + f.notes.value.trim() : "");
      store(CNT, cnt + 1);
      window.open(waLink(msg), "_blank", "noopener");
    });
  }
})();
