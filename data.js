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

function loadData() {
  return Promise.resolve({ config: CONFIG, pledges: PLEDGES.slice() });
}

/* Ezres tagolás törhetetlen szóközzel (a böngésző a négyjegyű számokat nem tagolja). */
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
function ft(n) { return fmt(n) + "\u00a0Ft"; }
function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

/* A kezdeményező sora, és hogy egy adott embernek hány futása van lefutva. */
function ownOf(pledges) { return pledges.filter(function (p) { return p.own; })[0] || pledges[0]; }
function doneOf(p, own) { return Math.min(p.follows ? own.done : p.done, p.runs); }

/*
  Összesítés a mutatókhoz. A feloldott pénz mindenkinél a saját (támogatónál a kezdeményező)
  lefutott futásai szorozva a saját összegével. A futások és km csak a futókat számolják,
  hogy a támogatók ne számítsanak duplán.
*/
function summarize(pledges) {
  var own = ownOf(pledges);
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
