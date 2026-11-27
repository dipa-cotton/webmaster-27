/*
  Shortcuts used in the code
    S = the saved player state      n = a copy of S being changed
    m = a module                    mi = module number (0 to 11)
    rd(n, i) = steps finished in module i (0, 1, 2 = learning objects, 3 = great tree)
  Saved progress lives in the browser under the key "aiexp3" (see fresh()).
*/
/* state.js: Shared helpers, saved progress, XP, badges, and unlock rules. */
const { useState, useEffect, useRef } = React;
const html = htm.bind(React.createElement);
const TAU = Math.PI * 2,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const BADGES = [
  ["first", "First Steps", "Finish a learning object"],
  ["core", "Core Graduate", "Finish Modules 1 to 6"],
  ["spec", "Specialist", "Finish an optional module"],
  ["all", "Master Explorer", "Finish all 12 modules"],
  ["many", "Many Paths", "Try 3 learning styles"],
  ["streak", "Streak", "Learn 3 days in a row"],
  ["friend", "Trail Buddy", "Add a leaderboard friend"],
  ["arcade", "Arcade Star", "Play a mini game"],
  ["mission", "Mission Maker", "Complete a mission"],
];
const REWARDS = [
  [2, "Hint charms", "3 hints that remove a wrong answer"],
  [3, "Lantern", "See farther through the forest"],
  [4, "Trail boots", "Walk faster"],
  [5, "Golden compass", "A compass points to your next target"],
];
const GAMES = [
  ["mem", "Memory Match", "Flip cards to match AI terms with their meanings.", 1],
  ["truth", "Truth Check", "Spot which AI statements are true.", 2],
  ["sort", "Data Sorter", "Sort scenarios by learning type before time runs out.", 3],
  ["catch", "Token Catch", "Catch helpful prompt words and dodge the bad ones.", 4],
];
const QUESTS = [
  ["les", "Finish 1 learning object", 1],
  ["ans", "Answer 3 questions correctly", 3],
  ["xp", "Earn 50 XP today", 50],
];
const MODES = [
  ["text", "Text"],
  ["visual", "Diagrams"],
  ["audio", "Audio"],
  ["mixed", "Mixed"],
];
const CVOICES = ["buttery", "airy", "glassy", "rounded"];
const day = (o = 0) => new Date(Date.now() + o * 864e5).toLocaleDateString("en-CA");
// Brand-new player data. Add new saved fields here.
const fresh = () => ({
  xp: 0,
  read: {},
  mdone: {},
  badges: {},
  streak: { n: 0, last: "" },
  daily: { date: "", les: 0, ans: 0, xp: 0, claimed: {} },
  used: 0,
  friends: [],
  modes: {},
  seen: {},
  missions: {},
  games: {},
  best: {},
  nd: 0,
  certName: "",
  set: {
    mode: "mixed",
    size: 1,
    space: 0,
    calm: false,
    rate: 1,
    name: "Explorer",
    voice: "buttery",
    bvoice: "",
    sfx: true,
  },
});
let S0 = fresh();
try {
  const r = JSON.parse(localStorage.getItem("aiexp3"));
  S0 = Object.assign(fresh(), r);
  S0.set = Object.assign(fresh().set, r && r.set);
} catch (e) {}
const rd = (n, i) => n.read[MODS[i].id] || [];
// A module is done when objects 0, 1, 2 and the tree (3) are all finished.
const isDone = (n, i) => [0, 1, 2, 3].every((k) => rd(n, i).includes(k));
const coreN = (n) => MODS.slice(0, 6).filter((m, i) => isDone(n, i)).length;
const coreDone = (n) => coreN(n) == 6;
// Core modules unlock in order. Specializations unlock after all six core modules.
const open = (n, i) => (i < 6 ? i == 0 || isDone(n, i - 1) : coreDone(n));
const nDone = (n) => MODS.filter((m, i) => isDone(n, i)).length;
const lvlOf = (n) => Math.floor(n.xp / 100) + 1;
// Updates the daily streak and resets daily quests.
function touch(n) {
  const t = day();
  if (n.daily.date != t) n.daily = { date: t, les: 0, ans: 0, xp: 0, claimed: {} };
  if (n.streak.last != t) {
    n.streak.n = n.streak.last == day(-1) ? n.streak.n + 1 : 1;
    n.streak.last = t;
  }
}
function xp(n, x) {
  n.xp += x;
  n.daily.xp += x;
}
// Runs after every change: awards badges, level rewards, and unlocks.
function finish(n) {
  const msgs = [],
    l0 = n.lv || 1,
    aw = (id) => {
      if (!n.badges[id]) {
        n.badges[id] = 1;
        msgs.push("Badge: " + BADGES.find((b) => b[0] == id)[1]);
      }
    };
  MODS.forEach((m, i) => {
    if (isDone(n, i) && !n.mdone[m.id]) {
      n.mdone[m.id] = 1;
      xp(n, 60);
      n.fresh = i;
    }
  });
  if (Object.values(n.read).some((a) => a.length)) aw("first");
  if (coreDone(n) && !n.badges.core) {
    aw("core");
    msgs.push("Certificate unlocked");
  }
  if (MODS.some((m, i) => i >= 6 && isDone(n, i))) aw("spec");
  if (nDone(n) == TRAILS) aw("all");
  if (Object.keys(n.modes).length >= 3) aw("many");
  if (n.streak.n >= 3) aw("streak");
  if (n.friends.length) aw("friend");
  if (Object.keys(n.games).length) aw("arcade");
  if (Object.keys(n.missions).length) aw("mission");
  n.lv = lvlOf(n);
  REWARDS.forEach((r) => {
    if (n.lv >= r[0] && l0 < r[0]) msgs.push("Reward unlocked: " + r[1]);
  });
  const nd = nDone(n);
  GAMES.forEach((g) => {
    if (nd >= g[3] && (n.nd || 0) < g[3]) msgs.push("Mini game unlocked: " + g[1]);
  });
  n.nd = nd;
  return msgs;
}
