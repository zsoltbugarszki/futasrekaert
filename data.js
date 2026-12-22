/*
  Adatok és közös segédfüggvények. Az index.html és a widget.html is ezt használja.
  Később a loadData() függvény törzsét kell lecserélni a Google Táblázat (közzétett CSV) beolvasására,
  a visszaadott forma ugyanez marad. Lásd README.md.
*/
const CONFIG = {
  moneyGoal: 1000000,   // a gyűjtés célja vállalásban, Ft (még eldöntendő)
  updated: "2026. december 20.",
  pageUrl: "index.html",                          // a teljes oldal címe (GitHub Pages vagy WordPress aloldal)
  storyUrl: "https://rekameggyogyul.org/",
  donateUrl: "https://rekameggyogyul.org/#adomany",
  payText: "",           // az utalás szövege a jelentkezés utáni üzenetben (kedvezményezett, számlaszám, közlemény szabálya)
  demo: false,           // false: eltűnnek a "minta adatok" jelzések
  devLinks: false        // fejlesztői nézet link az oldal alján (a csak bemutatásra szánt példányban false)
};

/*
  Egy sor egy ember. Kétféle lehet:
  - futó (alapértelmezett): saját futásaira vállal. done = eddig lefutott futásai, km = megfutott km.
  - támogató (follows: true): a kezdeményező futásaihoz csatlakozik, nem fut. A lefutott futásai
    a kezdeményező lefutott futásai (az oldal számolja), ezért nincs done és km.
  paid = a kampánycsapat által igazolt befizetés (Ft). Az első sor a kezdeményező (own: true).
*/
const PLEDGES = [
  { name: "Bugarszki Zsolt", runs: 50, amount: 6000, done: 0, km: 0, paid: 0, own: true }
];

/* A csatlakozók a Google Táblázat "Publikus" lapjáról jönnek (csak név, futásszám, összeg, mód; e-mail nincs benne). */
const SHEET_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTv6OkIuJaYAgdkjzb0P1eP-vJg9X3wvwVMK2Fp0ilEkJJuOhgaw-n5f4h5GOZC4NspOxI-JaEat6aD/pub?gid=777001&single=true&output=csv";

function parseCSV(text) {
  var rows = [], row = [], cell = "", q = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function loadData() {
  var base = PLEDGES.slice();
  var own = base.filter(function (p) { return p.own; })[0];
  var days = [];
  return fetch(SHEET_CSV + "&t=" + Date.now())
    .then(function (r) { if (!r.ok) throw new Error("csv " + r.status); return r.text(); })
    .then(function (text) {
      var rows = parseCSV(text).slice(1);
      rows.forEach(function (r) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(String(r[8] || "").trim())) days.push({ day: r[8].trim(), runs: Math.round(+r[9]) || 0, km: +r[10] || 0 });
        var name = String(r[0] || "").trim().slice(0, 40);
        var mode = r[3];
        var done = Math.max(0, Math.round(+r[4]) || 0);
        var km = Math.max(0, +r[5] || 0);
        var paid = Math.max(0, Math.round(+r[6]) || 0);
        if (mode === "own") {           // a kezdeményező sora: csak a számlálókat vesszük át
          if (own) { own.done = Math.min(done, own.runs); own.km = km; own.paid = paid; }
          return;
        }
        var runs = Math.round(+r[1]), amount = Math.round(+r[2]), follows = mode === "follow";
        if (!name || !(runs >= 1) || !(amount >= 100)) return;
        runs = Math.min(runs, own ? own.runs : 50);
        amount = Math.min(amount, 1000000);
        var p = { name: name, runs: runs, amount: amount, paid: paid };
        if (follows) p.follows = true; else { p.done = Math.min(done, runs); p.km = km; }
        base.push(p);
      });
      return { config: CONFIG, pledges: base, days: days };
    })
    .catch(function () { return { config: CONFIG, pledges: PLEDGES.slice(), days: [] }; });
}

/* Ezres tagolás törhetetlen szóközzel (a böngésző a négyjegyű számokat nem tagolja). */
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
function ft(n) { return fmt(n) + "\u00a0Ft"; }
function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

/* A kezdeményező sora, és hogy egy adott embernek hány futása van lefutva. */
function ownOf(pledges) { return pledges.filter(function (p) { return p.own; })[0] || pledges[0]; }
function runnersDone(pledges) { return pledges.reduce(function (t, p) { return t + (p.follows ? 0 : (p.done || 0)); }, 0); }
function doneOf(p, total) { return Math.min(p.follows ? total : p.done, p.runs); }

/*
  Összesítés a mutatókhoz. A feloldott pénz mindenkinél a saját (támogatónál a kezdeményező)
  lefutott futásai szorozva a saját összegével. A futások és km csak a futókat számolják,
  hogy a támogatók ne számítsanak duplán.
*/
function summarize(pledges) {
  var own = runnersDone(pledges);
  var s = { pledged: 0, unlocked: 0, paid: 0, runsPledged: 0, runsDone: 0, km: 0, runners: 0, followers: 0, people: pledges.length };
  pledges.forEach(function (p) {
    var done = doneOf(p, own);
    s.pledged += p.runs * p.amount;
    s.unlocked += done * p.amount;
    s.paid += p.paid;
    if (p.follows) { s.followers++; }
    else { s.runners++; s.runsPledged += p.runs; s.runsDone += done; s.km += p.km; }
  });
  return s;
}
