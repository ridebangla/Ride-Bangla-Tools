/* Admin-controlled maintenance gate (Admin Console > App Management). Fails open. */
(function () {
  var TARGET = (document.currentScript && document.currentScript.getAttribute("data-target")) || "";
  if (!TARGET) return;
  var URL = "https://firestore.googleapis.com/v1/projects/ride-bangla-app/databases/(default)/documents/app_config/" + TARGET;
  function show(en, bn) {
    var isBn = /^bn/i.test(navigator.language || "");
    var text = (isBn ? bn : en) || en || bn || (isBn ? "আমরা শীঘ্রই ফিরে আসছি।" : "We will be back shortly. Please try again later.");
    var el = document.getElementById("rb-release-gate");
    if (!el) {
      el = document.createElement("div");
      el.id = "rb-release-gate";
      el.setAttribute("role", "alert");
      el.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fff;color:#111827;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:28px;text-align:center;font-family:system-ui,sans-serif";
      document.body.appendChild(el);
    }
    el.innerHTML = "";
    var h = document.createElement("h1"); h.style.cssText = "font-size:24px;font-weight:800;margin:0"; h.textContent = isBn ? "রক্ষণাবেক্ষণ চলছে" : "Under maintenance";
    var p = document.createElement("p"); p.style.cssText = "font-size:16px;color:#4B5563;margin:0;max-width:420px;line-height:1.5"; p.textContent = text;
    el.appendChild(h); el.appendChild(p);
  }
  function hide() { var el = document.getElementById("rb-release-gate"); if (el) el.remove(); }
  function load() {
    fetch(URL).then(function (r) { if (r.status === 404) return hide(); if (!r.ok) return; return r.json().then(function (b) {
      var f = (b && b.fields) || {};
      if (f.maintenanceMode && f.maintenanceMode.booleanValue === true) show(f.message && f.message.stringValue, f.messageBn && f.messageBn.stringValue); else hide();
    }); }).catch(function () {});
  }
  load(); setInterval(load, 300000);
})();
