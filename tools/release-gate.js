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
  function notice(f) {
    var old = document.getElementById("rb-notice");
    var on = f.noticeActive && f.noticeActive.booleanValue === true && f.noticeTitle && f.noticeTitle.stringValue;
    if (!on) { if (old) old.remove(); return; }
    var id = TARGET + ":" + ((f.noticeId && f.noticeId.stringValue) || f.noticeTitle.stringValue);
    try { if (localStorage.getItem("rb-notice-dismissed") === id) { if (old) old.remove(); return; } } catch (e) {}
    var lvl = (f.noticeLevel && f.noticeLevel.stringValue) || "info";
    var isBn = /^bn/i.test(navigator.language || "");
    var en = f.noticeBody && f.noticeBody.stringValue, bn = f.noticeBodyBn && f.noticeBodyBn.stringValue;
    var text = (isBn ? bn : en) || en || bn || "";
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "rb-notice";
    el.setAttribute("role", "alert");
    var emergency = lvl === "emergency";
    var bg = { info: "#DBEAFE", offer: "#DCFCE7", warning: "#FEF3C7", emergency: "#FEF2F2" }[lvl] || "#DBEAFE";
    el.style.cssText = emergency
      ? "position:fixed;inset:0;z-index:2147483646;background:" + bg + ";color:#111827;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:28px;text-align:center;font-family:system-ui,sans-serif"
      : "position:fixed;top:0;left:0;right:0;z-index:2147483646;background:" + bg + ";color:#111827;display:flex;align-items:flex-start;gap:12px;padding:10px 16px;font-family:system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.15)";
    var box = document.createElement("div"); box.style.cssText = "flex:1";
    var h = document.createElement("div"); h.style.cssText = "font-weight:800;font-size:" + (emergency ? "24px" : "14px") + (emergency ? ";color:#B91C1C" : ""); h.textContent = (emergency ? "\u26A0 " : "") + f.noticeTitle.stringValue;
    var p = document.createElement("div"); p.style.cssText = "font-size:" + (emergency ? "16px" : "13px") + ";margin-top:4px;line-height:1.5"; p.textContent = text;
    box.appendChild(h); box.appendChild(p);
    var b = document.createElement("button");
    b.style.cssText = emergency ? "background:#B91C1C;color:#fff;border:0;border-radius:10px;padding:12px 28px;font-weight:800;font-size:15px;cursor:pointer" : "background:none;border:0;font-size:18px;font-weight:800;cursor:pointer";
    b.textContent = emergency ? (isBn ? "বুঝেছি" : "I understand") : "\u2715";
    b.setAttribute("aria-label", "Dismiss");
    b.onclick = function () { try { localStorage.setItem("rb-notice-dismissed", id); } catch (e) {} el.remove(); };
    el.appendChild(box); el.appendChild(b);
    document.body.appendChild(el);
  }
  function hide() { var el = document.getElementById("rb-release-gate"); if (el) el.remove(); }
  function load() {
    fetch(URL).then(function (r) { if (r.status === 404) { hide(); var n = document.getElementById("rb-notice"); if (n) n.remove(); return; } if (!r.ok) return; return r.json().then(function (b) {
      var f = (b && b.fields) || {};
      notice(f);
      if (f.maintenanceMode && f.maintenanceMode.booleanValue === true) show(f.message && f.message.stringValue, f.messageBn && f.messageBn.stringValue); else hide();
    }); }).catch(function () {});
  }
  load(); setInterval(load, 300000);
})();
