/* app.js: The main app: pages, HUD, settings, and start-up. */
/* ---------- app ---------- */
// The main app. Pages are the small functions inside it: trail, play, dash, coll, arc, gloss, board, sett.
function App() {
  const [S, setS] = useState(S0),
    [v, setV] = useState("trail"),
    [mi, setMi] = useState(0),
    [theme, setTh] = useState(() => {
      let t = "light";
      try {
        t = localStorage.getItem("aiexp3-theme") || "light";
      } catch (e) {}
      document.documentElement.dataset.theme = t;
      return t;
    }),
    [msg, setMsg] = useState(""),
    [openS, setOpenS] = useState(null),
    [near, setNear] = useState(-1),
    [rw, setRw] = useState(null),
    [intro, setIntro] = useState(false),
    [pause, setPause] = useState(false),
    [big, setBig] = useState(false),
    [xf, setXf] = useState(null),
    [bvs, setBvs] = useState([]),
    [tts, setTts] = useState(false),
    [code, setCode] = useState(""),
    [game, setGame] = useState(null),
    [q, setQ] = useState("");
  const R = { mini: useRef(), lbl: useRef([]), arrow: useRef() },
    nearRef = useRef(-1);
  nearRef.current = near;
  BLOCK.v = openS != null || rw != null || intro || pause;
  FOCUS.k = openS == null ? -1 : openS;
  CALM = S.set.calm || matchMedia("(prefers-reduced-motion: reduce)").matches;
  SFX.on = S.set.sfx !== false;
  const flash = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(""), 3200);
  };
  const upd = (fn) => {
    const n = JSON.parse(JSON.stringify(S));
    touch(n);
    fn(n);
    const m = finish(n),
      f = n.fresh;
    delete n.fresh;
    try {
      localStorage.setItem("aiexp3", JSON.stringify(n));
    } catch (e) {}
    setS(n);
    if (n.xp > S.xp) setXf({ k: Date.now(), v: n.xp - S.xp });
    if (f != null) {
      setRw(f);
      chime("win");
    }
    if (m.length) {
      setMsg(m.join(" and "));
      setTimeout(() => setMsg(""), 3800);
    }
  };
  const set = (k, val) =>
    upd((n) => {
      n.set[k] = val;
      if (k == "mode") n.modes[val] = 1;
    });
  useEffect(() => {
    document.body.style.fontSize = 17 * S.set.size + "px";
    document.body.style.lineHeight = S.set.space ? 1.95 : 1.55;
  }, [S.set.size, S.set.space]);
  useEffect(() => {
    if (xf) {
      const t = setTimeout(() => setXf(null), 1500);
      return () => clearTimeout(t);
    }
  }, [xf]);
  useEffect(() => {
    try {
      if (window.claude && claude.use)
        claude
          .use("tts")
          .then((t) => {
            TTS = t || null;
            setTts(!!t);
            try {
              t && t.setRate && t.setRate(1);
            } catch (e) {}
          })
          .catch(() => {});
    } catch (e) {}
    const f = () => {
      try {
        setBvs(speechSynthesis.getVoices().filter((x) => /^en/i.test(x.lang)));
      } catch (e) {}
    };
    f();
    try {
      speechSynthesis.onvoiceschanged = f;
    } catch (e) {}
  }, []);
  useEffect(() => {
    const M = {
      w: "f",
      ArrowUp: "f",
      s: "b",
      ArrowDown: "b",
      a: "l",
      d: "r",
      ArrowLeft: "tl",
      ArrowRight: "tr",
    };
    const dn = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || v != "play") return;
      const k = e.key.length == 1 ? e.key.toLowerCase() : e.key;
      if (M[k]) {
        KEYS[M[k]] = 1;
        e.preventDefault();
      }
      if ((k == "e" || k == "Enter") && nearRef.current >= 0 && !BLOCK.v) {
        e.preventDefault();
        setOpenS(nearRef.current);
      }
      if (k == "m") setBig((b) => !b);
      if (k == "p" || k == "Escape") setPause((p) => !p);
    };
    const up = (e) => {
      const k = e.key.length == 1 ? e.key.toLowerCase() : e.key;
      if (M[k]) KEYS[M[k]] = 0;
    };
    addEventListener("keydown", dn);
    addEventListener("keyup", up);
    return () => {
      removeEventListener("keydown", dn);
      removeEventListener("keyup", up);
    };
  }, [v]);
  const flip = () => {
    const t = theme == "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("aiexp3-theme", t);
    } catch (e) {}
    setTh(t);
  };
  const lvl = lvlOf(S),
    has = (l) => lvl >= l,
    hints = Math.max(0, (has(2) ? 3 : 0) - S.used),
    fx = { lantern: has(3), boots: has(4), compass: has(5) };
  const sk = [day(), day(-1)].includes(S.streak.last) ? S.streak.n : 0,
    D = S.daily.date == day() ? S.daily : { les: 0, ans: 0, xp: 0, claimed: {} };
  const steps = MODS.reduce((a, m, i) => a + rd(S, i).length, 0),
    pct = Math.round((steps / (TRAILS * 4)) * 100),
    nd = nDone(S),
    corePct = Math.round((MODS.slice(0, 6).reduce((a, m, i) => a + rd(S, i).length, 0) / 24) * 100);
  const go = (x) => {
    setV(x);
    scrollTo(0, 0);
  };
  const fsOn = () => {
      try {
        const e = document.documentElement;
        e.requestFullscreen && e.requestFullscreen().catch(() => {});
      } catch (e) {}
    },
    fsOff = () => {
      try {
        document.fullscreenElement && document.exitFullscreen();
      } catch (e) {}
    };
  const start = (i) => {
    setMi(i);
    if (!PL[i]) PL[i] = { x: 0, z: 11, yaw: 0, pitch: 0 };
    AUTO.v = false;
    setIntro(!S.seen[MODS[i].id]);
    setPause(false);
    setOpenS(null);
    setNear(-1);
    fsOn();
    go("play");
  };
  const leave = () => {
    AUTO.v = false;
    Object.keys(KEYS).forEach((k) => (KEYS[k] = 0));
    stopSpeech();
    setOpenS(null);
    setPause(false);
    fsOff();
    go("trail");
  };
  const pass = (idx, did) => {
    const id = MODS[mi].id;
    chime("win");
    upd((n) => {
      n.read[id] = [...new Set([...(n.read[id] || []), idx])];
      xp(n, idx == 3 ? 45 : 25);
      if (idx < 3) n.daily.les++;
      if (idx == 3 && did) {
        xp(n, 25);
        n.missions[id] = 1;
      }
    });
    setOpenS(null);
  };
  const myCode = btoa(encodeURIComponent(JSON.stringify({ n: S.set.name, x: S.xp, c: nd })));
  const addF = () => {
    try {
      const o = JSON.parse(decodeURIComponent(atob(code.trim())));
      if (!o.n) throw 0;
      upd((n) => {
        n.friends = n.friends
          .filter((f) => f.n != o.n)
          .concat([{ n: o.n, x: +o.x || 0, c: +o.c || 0 }]);
      });
      setCode("");
    } catch (e) {
      flash("That code didn’t work. Ask your friend to copy it again.");
    }
  };
  const modeBtns = () =>
    html`<div className="tb">${MODES.map((x) => html`<button key=${x[0]} className="g" aria-pressed=${S.set.mode == x[0]} onClick=${() => set("mode", x[0])}>${x[1]}</button>`)}</div>`;
  const card = (m, i) => {
    const d = isDone(S, i),
      o = open(S, i),
      r = rd(S, i);
    return html`<div key=${i} className=${"card" + (d ? " done" : !o ? " lock" : "")}>
        <div className="tb">
          <span className="num">${i + 1}</span>
          <span className="pill">${d ? "Complete" : !o ? "Locked" : r.length + " of 4 steps"}</span>
        </div>
        <h3>${m.reg}</h3>
        <p style=${{ margin: "0 0 4px", fontWeight: 700 }}>${m.t}</p>
        <p className="s" style=${{ margin: 0 }}>${m.sub}</p>
        <div className="dots" aria-hidden="true">${[0, 1, 2].map((k) => html`<i key=${k} className=${r.includes(k) ? "on" : ""}>
          </i>`)}<i className=${"tr" + (r.includes(3) ? " on" : "")}>
          </i>
        </div>
        <button disabled=${!o} onClick=${() => start(i)}>${!o ? (i < 6 ? "Finish region " + i + " first" : "Finish the core trail first") : d ? "Walk again" : r.length ? "Resume" : "Enter region"}</button>
      </div>`;
  };
  const trail =
    () => html`<section className="hero">
        <h1>Walk through the forest of AI.</h1>
        <p>Each module is its own forest clearing. Explore in first person, open three learning objects, then wake the great tree to finish the region. Complete the six core regions to earn your certificate, then unlock six specializations.</p>
      </section>
${coreDone(S) && html`<div className="card" style=${{ margin: "18px 0" }}>
    <h3>Your certificate is ready</h3>
    <p>You finished the core trail. Add your name and download it.</p>
    <button onClick=${() => go("cert")}>Get my certificate</button>
  </div>`}
<h2 className="sec">Core trail</h2>
  <p className="s">Finish each region to unlock the next. ${corePct}% complete.</p>
  <div className="map">${MODS.slice(0, 6).map((m, i) => card(m, i))}</div>
<h2 className="sec">Specializations</h2>
  <p className="s">${coreDone(S) ? "Unlocked. Take them in any order." : "Unlock these by finishing the six core regions."}</p>
  <div className="map">${MODS.slice(6).map((m, i) => card(m, i + 6))}</div>`;
  const gt = (m, dnL, tdone) =>
    dnL.length == 0
      ? ["Welcome to " + m.reg, "Explore the clearing. Glowing objects hold short lessons."]
      : dnL.length < 3
        ? ["Keep exploring", "Next up: " + m.O[[0, 1, 2].find((k) => !dnL.includes(k))].t + "."]
        : !tdone
          ? ["The great tree is awake", "Walk to the big tree and review what you learned."]
          : ["Region complete", "Head back to the forest map, or keep wandering."];
  const play = () => {
    const m = MODS[mi],
      r = rd(S, mi),
      dnL = r.filter((k) => k < 3),
      tdone = r.includes(3),
      g = gt(m, dnL, tdone),
      lbls = [0, 1, 2, 3].map((i) => {
        const d = i < 3 ? dnL.includes(i) : tdone;
        return html`<div key=${i} ref=${(el) => {
          R.lbl.current[i] = el;
        }} className=${"lbl" + (d ? " dn" : "") + (near == i ? " near" : "")}>
          <small>${i < 3 ? "LEARNING OBJECT " + (i + 1) : "THE GREAT TREE"}</small>${i < 3 ? m.O[i].t : tdone ? "Complete" : dnL.length == 3 ? "Ready for review" : "Finish 3 lessons first"}${near == i && (i < 3 || dnL.length == 3) && !d ? "  (press E)" : ""}</div>`;
      });
    return html`<${Journey} mi=${mi} dn=${dnL} tdone=${tdone} fx=${fx} theme=${theme} onNear=${setNear} R=${R}>
<div className="hud tl np">
    <span className="brand">AI EXPEDITION</span>
    <span className="mpill">
      <span className="dot">
      </span>${m.reg}</span>
  </div>
<div className="hud prog np">
    <div className="pt">Lessons completed: ${dnL.length} of 3${tdone ? ", great tree complete" : ""}</div>
    <div className="ops">${[0, 1, 2].map((i) => html`<div key=${i} className=${"op" + (dnL.includes(i) ? " done" : "")}>${m.O[i].t}</div>`)}<div className=${"op" + (tdone ? " done" : dnL.length == 3 ? " now" : "")}>Great tree</div>
    </div>
  </div>
<div className="hud gc">
    <div className="av">${ASSETS.guide ? html`<img src=${ASSETS.guide} alt="Guide"/>` : html`<span>Guide image</span>`}</div>
    <div className="lab">WREN, YOUR GUIDE</div>
    <h3>${g[0]}</h3>
    <p>${g[1]}</p>
    <div className="tb">${
      !tdone &&
      html`<button onClick=${() => {
        AUTO.v = true;
      }}>Show me the way</button>`
    }<button className="g" onClick=${() => speak(g[0] + ". " + g[1], { ...S.set, voice: "airy" })}>Talk</button>${tdone && html`<button onClick=${leave}>Forest map</button>`}</div>
    </div>
<div className="hud tr2">
    <button className="g ico" style=${{ background: "var(--card)" }} onClick=${flip} aria-label="Toggle light and dark mode">${theme == "light" ? html`<${Moon}/>` : html`<${Sun}/>`}</button>
    <button className="g" style=${{ background: "var(--card)" }} onClick=${() => setBig((b) => !b)}>Minimap</button>
    <button className="g" style=${{ background: "var(--card)" }} onClick=${() => setPause(true)}>Pause</button>
    <button className="g" style=${{ background: "var(--card)" }} onClick=${leave}>Forest map</button>
  </div>
${lbls}
<canvas ref=${R.mini} className=${"hud mini np" + (big ? " big" : "")} width="150" height="150">
  </canvas>
${fx.compass && html`<div className="hud cmp np" aria-hidden="true">
    <i ref=${R.arrow}>
    </i>
  </div>`}
<div className="hud keys np">
    <kbd>WASD</kbd> move <kbd>Arrows</kbd> or drag to look <kbd>E</kbd> use <kbd>M</kbd> map <kbd>P</kbd> pause</div>
<${Pad}/>
${near >= 0 && openS == null && !BLOCK.v && html`<div className="hud" style=${{ bottom: 90, left: "50%", transform: "translateX(-50%)" }}>${near < 3 || dnL.length == 3 ? html`<button onClick=${() => setOpenS(near)}>${near == 3 ? "Wake the great tree" : "Open learning object"}</button>` : html`<div className="mpill">Finish the 3 lessons to wake the tree</div>`}</div>`}
${
  intro &&
  html`<div className="ctr">
      <div className="mb">
        <span className="pill">REGION ${mi + 1}</span>
        <h1 style=${{ fontSize: "2.6rem", margin: "12px 0" }}>${m.reg}</h1>
        <p>${m.t}. ${m.sub}. Explore the clearing, open the three glowing learning objects, then wake the great tree.</p>
        <div className="tb">
          <button onClick=${() => {
    setIntro(false);
    upd((n) => {
      n.seen[m.id] = 1;
    });
  }}>Let’s go</button><button className="g" onClick=${() => {
    setIntro(false);
    upd((n) => {
      n.seen[m.id] = 1;
    });
    setBig(true);
  }}>Show the minimap</button>
  </div>
  </div>
  </div>`
}
${pause && html`<div className="ctr">
    <div className="mb">
      <h2 style=${{ fontSize: "2.2rem", marginBottom: 12 }}>Paused</h2>
      <h3 style=${{ fontSize: "1.2rem" }}>How do you like to learn?</h3>
      <div style=${{ margin: "8px 0 14px" }}>${modeBtns()}</div>
      <div className="tb">
        <button className="g" aria-pressed=${S.set.sfx !== false} onClick=${() => set("sfx", S.set.sfx === false)}>Sound effects ${S.set.sfx !== false ? "on" : "off"}</button>
        <button className="g" aria-pressed=${S.set.calm} onClick=${() => set("calm", !S.set.calm)}>Calm mode ${S.set.calm ? "on" : "off"}</button>
      </div>
      <div className="tb" style=${{ marginTop: 18 }}>
        <button onClick=${() => setPause(false)}>Resume</button>
        <button className="g" onClick=${leave}>Exit to forest map</button>
      </div>
    </div>
  </div>`}
${
  openS != null &&
  html`<${Station} key=${openS} mi=${mi} m=${m} idx=${openS} set=${S.set} hints=${hints} onHint=${() =>
    upd((n) => {
      n.used++;
    })} onAns=${() =>
    upd((n) => {
      n.daily.ans++;
    })} onPass=${pass} onClose=${() => {
    stopSpeech();
    setOpenS(null);
  }}/>`
}
${
  rw != null &&
  html`<div className="ctr">
      <div className="mb">
        <h1 style=${{ fontSize: "2.6rem" }}>Region complete</h1>
        <p>You found <b>${MODS[rw].pet[0]}</b> and <b>${MODS[rw].pet[1]}</b>.</p>
        <div className="two">
          <${Slot} src=${ASSETS.creature[rw]} label=${MODS[rw].pet[0]}/>
          <${Slot} src=${ASSETS.rock[rw]} label=${MODS[rw].pet[1]}/>
        </div>
        <div className="tb">
          <button onClick=${() => {
    setRw(null);
    leave();
    go("coll");
  }}>See my collection</button>
    <button className="g" onClick=${() => setRw(null)}>Keep exploring</button>
  </div>
  </div>
  </div>`
}
<//>`;
  };
  const dash =
    () => html`<div className="grid">
        <section className="card">
          <h2>Progress</h2>
          <div className="m" style=${{ height: 16, margin: "12px 0" }}>
            <i style=${{ width: pct + "%" }}/>
          </div>
          <p className="s">${pct}% of all steps, ${nd} of ${TRAILS} regions complete</p>
          <div className="st">
            <div>
              <b>${S.xp}</b>XP</div>
            <div>
              <b>${lvl}</b>Level</div>
            <div>
              <b>${sk}</b>Day streak</div>
            <div>
              <b>${nd}</b>Regions</div>
          </div>
        </section>
<section className="card">
    <h2>Daily quests</h2>${QUESTS.map((q) => {
      const ok = D[q[0]] >= q[2],
        cl = D.claimed[q[0]];
      return html`<div className="q" key=${q[0]}>
          <span>${q[1]} <span className="s">(${Math.min(D[q[0]], q[2])} of ${q[2]})</span>
          </span>
          <button disabled=${!ok || cl} onClick=${() =>
        upd((n) => {
          n.daily.claimed[q[0]] = 1;
          xp(n, 20);
        })}>${cl ? "Claimed" : "Claim 20 XP"}</button>
        </div>`;
    })}</section></div>
<section className="card" style=${{ marginTop: 18 }}>
    <h2 style=${{ marginBottom: 10 }}>Region progress</h2>${MODS.map((m, i) => html`<div className="row" key=${m.id}>
      <span>
        <b>${i + 1}. ${m.reg}</b> <span className="s">${m.core ? "Core" : "Specialization"}</span>
      </span>
      <span className="pill">${isDone(S, i) ? "Complete" : open(S, i) ? rd(S, i).length + " of 4 steps" : "Locked"}</span>
    </div>`)}</section>
<section className="card" style=${{ marginTop: 18 }}>
    <h2 style=${{ marginBottom: 10 }}>Rewards</h2>${REWARDS.map((r) => html`<div className="row" key=${r[1]}>
      <span>
        <b>${r[1]}</b> <span className="s">${r[2]}</span>
      </span>
      <span className="pill">${has(r[0]) ? "Unlocked" : "Level " + r[0]}</span>
    </div>`)}${GAMES.map((g) => html`<div className="row" key=${g[0]}>
      <span>
        <b>${g[1]}</b> <span className="s">Mini game</span>
      </span>
      <span className="pill">${nd >= g[3] ? "Unlocked" : "Finish " + g[3] + " region" + (g[3] > 1 ? "s" : "")}</span>
    </div>`)}</section>
<section className="card" style=${{ marginTop: 18 }}>
    <h2 style=${{ marginBottom: 14 }}>Badges</h2>
    <div className="bd">${BADGES.map((b) => html`<div key=${b[0]} className=${"b" + (S.badges[b[0]] ? " on" : "")}>
        <div className="e">${b[1][0]}</div>
        <b>${b[1]}</b>
        <span>${b[2]}</span>
      </div>`)}</div>
  </section>
<p style=${{ marginTop: 22 }}>
    <button className="g" onClick=${() => {
      if (confirm("Reset all progress?")) {
        try {
          localStorage.removeItem("aiexp3");
        } catch (e) {}
        setS(fresh());
      }
    }}>Reset progress</button>
    </p>`;
  const coll = () =>
    html`<section className="hero">
        <h1>Your collection</h1>
        <p>Finish a region to earn its creature and rock. Add your artwork in the ASSETS block at the top of the code.</p>
      </section>
      <div className="grid">${MODS.map((m, i) => html`<div key=${i} className=${"card" + (isDone(S, i) ? " done" : " lock")}>
          <span className="pill">${isDone(S, i) ? "Collected" : "Locked"}</span>
          <h3>${m.reg}</h3>
          <div className="two">
            <div>
              <${Slot} src=${ASSETS.creature[i]} label=${m.pet[0]}/>
              <p className="s">${m.pet[0]}</p>
            </div>
            <div>
              <${Slot} src=${ASSETS.rock[i]} label=${m.pet[1]}/>
              <p className="s">${m.pet[1]}</p>
            </div>
          </div>
        </div>`)}</div>`;
  const arc = () =>
    html`<section className="hero">
        <h1>Arcade</h1>
        <p>Mini games unlock as you finish regions. Play each one once a day to earn bonus XP.</p>
      </section>
      <div className="grid">${GAMES.map(
      (g) => {
        const un = nd >= g[3];
        return html`<div key=${g[0]} className=${"card" + (un ? "" : " lock")}>
            <span className="pill">${un ? "Unlocked" : "Finish " + g[3] + " region" + (g[3] > 1 ? "s" : "")}</span>
            <h3>${g[1]}</h3>
            <p className="s">${g[2]}</p>
            <p className="s">${S.games[g[0]] == day() ? "XP already earned today" : "Bonus XP available today"}</p>
            <button disabled=${!un} onClick=${() => setGame(g)}>Play</button>
          </div>`;
      },
    )}</div>${
      game &&
      html`<${GameShell} key=${game[0] + Date.now()} g=${game} awarded=${S.games[game[0]] != day()} onClose=${() => setGame(null)} onEnd=${(
        gid,
        pts,
      ) =>
        upd((n) => {
          if (n.games[gid] != day()) {
            n.games[gid] = day();
            xp(n, pts);
          }
        })}/>`
    }`;
  const gloss = () => {
    const f = GLOSS.filter((x) => (x[0] + " " + x[1]).toLowerCase().includes(q.toLowerCase()));
    return html`<section className="hero">
        <h1>AI glossary</h1>
        <p>Look up the key words from every region.</p>
      </section>
      <section className="card">
        <input type="text" value=${q} onChange=${(e) => setQ(e.target.value)} placeholder="Search terms" aria-label="Search glossary"/>${f.map((x) => html`<div className="gl" key=${x[0]}>
          <b>${x[0]}</b>
          <div>${x[1]}</div>
        </div>`)}${!f.length && html`<p className="s">No matching terms.</p>`}</section>`;
  };
  const board = () => {
    const rows = [{ n: S.set.name + " (you)", x: S.xp, c: nd, me: 1 }, ...S.friends].sort(
      (a, b) => b.x - a.x,
    );
    return html`<section className="hero">
        <h1>Leaderboard</h1>
        <p>No accounts needed. Share your code with friends and add theirs to compare. A friend’s score updates when they send a new code.</p>
      </section>
<section className="card">
    <h2>Rankings</h2>${rows.map(
      (r, i) =>
        html`<div className="row" key=${r.n}>
            <span>
              <b>${i + 1}.</b> ${r.n}</span>
            <span className="tb">${r.x} XP, ${r.c} of ${TRAILS} regions ${
          !r.me &&
          html`<button className="g" onClick=${() =>
            upd((n) => {
              n.friends = n.friends.filter((f) => f.n != r.n);
            })}>Remove</button>`
        }</span>
        </div>`,
    )}</section>
<section className="card" style=${{ marginTop: 18 }}>
    <h3>My code</h3>
    <div className="tb" style=${{ margin: "10px 0" }}>
      <input type="text" readOnly value=${myCode} aria-label="My code" style=${{ flex: 1 }}/>
      <button onClick=${() => {
      try {
        navigator.clipboard.writeText(myCode);
        flash("Code copied");
      } catch (e) {}
    }}>Copy</button>
    </div>
      <h3 style=${{ marginTop: 16 }}>Add a friend’s code</h3>
      <div className="tb" style=${{ marginTop: 10 }}>
        <input type="text" value=${code} onChange=${(e) => setCode(e.target.value)} placeholder="Paste code" aria-label="Friend code" style=${{ flex: 1 }}/>
        <button onClick=${addF}>Add</button>
      </div>
    </section>`;
  };
  const sett =
    () => html`<section className="hero">
        <h1>Make it work for you</h1>
        <p>Choose how you like to learn. Changes apply in every region.</p>
      </section>
      <section className="card">
        <h3>Learning style</h3>
        <div style=${{ margin: "10px 0" }}>${modeBtns()}</div>
        <p className="s">Text shows the lesson. Diagrams show a flow chart first. Audio reads it aloud. Mixed shows everything.</p>
<div className="row">
    <span>Narrator voice ${tts ? "(Claude voices)" : "(browser voices)"}</span>${tts ? html`<select style=${{ maxWidth: 280 }} value=${S.set.voice} onChange=${(e) => set("voice", e.target.value)} aria-label="Narrator voice">${CVOICES.map((x) => html`<option key=${x} value=${x}>${x}</option>`)}</select>` : html`<select style=${{ maxWidth: 280 }} value=${S.set.bvoice} onChange=${(e) => set("bvoice", e.target.value)} aria-label="Narrator voice">
      <option value="">Best available</option>${bvs.map((x) => html`<option key=${x.name} value=${x.name}>${x.name}</option>`)}</select>`}</div>
<div className="row">
    <span>Audio speed</span>
    <span className="tb">${[0.8, 1, 1.25].map(
      (r) =>
        html`<button key=${r} className="g" aria-pressed=${S.set.rate == r} onClick=${() => {
          set("rate", r);
          try {
            TTS && TTS.setRate && TTS.setRate(r);
          } catch (e) {}
        }}>${r}x</button>`,
    )}</span></div>
<div className="row">
    <span>Sound effects</span>
    <button className="g" aria-pressed=${S.set.sfx !== false} onClick=${() => set("sfx", S.set.sfx === false)}>${S.set.sfx !== false ? "On" : "Off"}</button>
  </div>
<div className="row">
    <span>Text size</span>
    <span className="tb">
      <button className="g" onClick=${() => set("size", Math.max(0.9, +(S.set.size - 0.1).toFixed(2)))}>Smaller</button>
      <button className="g" onClick=${() => set("size", Math.min(1.4, +(S.set.size + 0.1).toFixed(2)))}>Larger</button>
    </span>
  </div>
<div className="row">
    <span>Extra line spacing</span>
    <button className="g" aria-pressed=${!!S.set.space} onClick=${() => set("space", S.set.space ? 0 : 1)}>${S.set.space ? "On" : "Off"}</button>
  </div>
<div className="row">
    <span>Calm mode (no bobbing, spinning, or word animation)</span>
    <button className="g" aria-pressed=${S.set.calm} onClick=${() => set("calm", !S.set.calm)}>${S.set.calm ? "On" : "Off"}</button>
  </div>
<div className="row">
    <span>Explorer name (leaderboard)</span>
    <input type="text" style=${{ maxWidth: 220 }} value=${S.set.name} maxLength="16" onChange=${(e) => set("name", e.target.value || "Explorer")}/>
  </div>
</section>`;
  const tabs = [
    ["trail", "Forest"],
    ["dash", "Dashboard"],
    ["coll", "Collection"],
    ["arc", "Arcade"],
    ["gloss", "Glossary"],
    ["cert", "Certificate"],
    ["board", "Leaderboard"],
    ["sett", "Settings"],
  ];
  return html`${
    v != "play" &&
    html`<header>
        <div className="bar">
          <div className="logo">AI EXPEDITION</div>
          <div className="lv">
            <b>Lv ${lvl}</b>
            <div className="m" role="progressbar" aria-label="XP to next level" aria-valuenow=${S.xp % 100} aria-valuemin="0" aria-valuemax="100">
              <i style=${{ width: (S.xp % 100) + "%" }}/>
            </div>
            <span className="s">${S.xp} XP</span>
          </div>
          <button className="g ico" onClick=${flip} aria-label="Toggle light and dark mode">${theme == "light" ? html`<${Moon}/>` : html`<${Sun}/>`}</button>
        </div>
<nav aria-label="Sections">${tabs.map((t) => html`<button key=${t[0]} className="g" aria-current=${v == t[0] ? "page" : undefined} onClick=${() => go(t[0])}>${t[1]}</button>`)}</nav>
</header>`
  }
<main className=${v == "play" ? "" : "wrap"}>${v == "trail" ? trail() : v == "play" ? play() : v == "dash" ? dash() : v == "coll" ? coll() : v == "arc" ? arc() : v == "gloss" ? gloss() : v == "cert" ? html`<${CertPage} S=${S} upd=${upd} ok=${coreDone(S)} flash=${flash}/>` : v == "board" ? board() : sett()}</main>${xf && html`<div className="xpf" key=${xf.k} aria-hidden="true">+${xf.v} XP</div>`}${msg && html`<div className="tst" role="status">${msg}</div>`}`;
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`);
