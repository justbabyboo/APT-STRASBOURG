/* ===================== À PERSONNALISER =====================
 * type   : "HDMI" ou "TV"
 * number : numéro du port HDMI (regarde derrière la télé / One Connect)
 * ========================================================== */
var SOURCES = [
  { name: "Apple TV",    type: "HDMI", number: 1, color: "#1c1c1e", icon: "apple" },
  { name: "PlayStation", type: "HDMI", number: 2, color: "#0050d8", icon: "ps" },
  { name: "Switch",      type: "HDMI", number: 3, color: "#e60012", icon: "switch" },
  { name: "Télévision",  type: "TV",   number: 1, color: "#3a3a3c", icon: "tv" }
];
/* ========================================================== */

var ICONS = {
  apple: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.3 1.2 9.7.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.2-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.6-3.9zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></svg>',
  ps: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M4 15l7 3"/><path d="M9.5 20V4l5 1.6c2 .7 2.6 2.4 1.6 4-.6 1-1.8 1-3.1.6V7.5"/><path d="M13 16.5l6-2.2"/></svg>',
  "switch": '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="4" width="8" height="16" rx="4"/><rect x="13" y="4" width="8" height="16" rx="4" fill="#fff"/><circle cx="7" cy="9" r="1.5" fill="#fff"/></svg>',
  tv: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="2.5" y="5" width="19" height="13" rx="2.5"/><path d="M8 21h8M9 2l3 3 3-3"/></svg>'
};

var isTizen = typeof tizen !== "undefined";
var focus = 0;
var watching = false;
var tilesEl = document.getElementById("tiles");

function render() {
  tilesEl.innerHTML = SOURCES.map(function (s, i) {
    return '<div class="tile' + (i === focus ? " focus" : "") + '" data-i="' + i + '">' +
      '<div class="card" style="background:' + s.color + '">' + ICONS[s.icon] + '</div>' +
      '<div class="label">' + s.name + '</div></div>';
  }).join("");
}

function toast(msg) {
  var t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 3500);
}

function tick() {
  var d = new Date(), h = d.getHours();
  document.getElementById("clock").textContent =
    ("0" + h).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  document.getElementById("greeting").textContent =
    h < 6 ? "Bonne nuit" : h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
}

/* Affiche la source plein écran dans la fenêtre TV de l'app. */
function open(s) {
  if (!isTizen) { toast("Aperçu navigateur : " + s.name + " (" + s.type + " " + s.number + ")"); return; }
  tizen.systeminfo.getPropertyValue("VIDEOSOURCE", function (info) {
    var list = (info.connected || []).concat(info.disconnected || []);
    var src = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].type === s.type && (s.type === "TV" || list[i].number === s.number)) { src = list[i]; break; }
    }
    if (!src) { toast(s.name + " introuvable (" + s.type + " " + s.number + ")"); return; }
    tizen.tvwindow.setSource(src, function () {
      tizen.tvwindow.show(function () {
        watching = true; document.body.classList.add("watching");
      }, function (e) { toast("Affichage impossible : " + e.message); },
      ["0px", "0px", "1920px", "1080px"], "MAIN");
    }, function (e) { toast("Source refusée : " + e.message); });
  }, function (e) { toast("Sources illisibles : " + e.message); });
}

function back() {
  if (!watching) return false;
  if (isTizen) tizen.tvwindow.hide(function () {}, function () {}, "MAIN");
  watching = false; document.body.classList.remove("watching");
  return true;
}

document.addEventListener("keydown", function (e) {
  switch (e.keyCode) {
    case 37: if (!watching && focus > 0) { focus--; render(); } break;           // ◀
    case 39: if (!watching && focus < SOURCES.length - 1) { focus++; render(); } break; // ▶
    case 13: if (!watching) open(SOURCES[focus]); break;                        // OK
    case 10009: case 8: case 27:                                                 // Retour
      if (!back() && isTizen) { /* déjà à l'accueil : on reste */ }
      break;
  }
});

tilesEl.addEventListener("click", function (e) {
  var t = e.target.closest(".tile"); if (!t) return;
  focus = +t.getAttribute("data-i"); render(); open(SOURCES[focus]);
});

render(); tick(); setInterval(tick, 10000);
