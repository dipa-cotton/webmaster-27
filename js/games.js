/* games.js: The four mini games and the game window. */
/* ---------- mini games ---------- */
const PAIRS = [
  ["Model", "A program trained to find patterns"],
  ["Token", "A small chunk of text"],
  ["Prompt", "Your instruction to an AI"],
  ["Bias", "Unfair skew learned from data"],
  ["Overfitting", "Memorizing instead of learning"],
  ["API", "How programs talk"],
  ["Label", "The correct answer"],
  ["Recall", "Real cases caught"],
];
const FACTS = [
  [
    "Large language models predict likely next tokens.",
    1,
    "They generate text one token at a time.",
  ],
  ["AI systems are always objective.", 0, "They learn from human data and can inherit bias."],
  ["A model that memorizes training data may fail on new data.", 1, "That is overfitting."],
  ["A confident AI answer is always correct.", 0, "Hallucinations sound confident but are false."],
  [
    "Precision asks how many flagged items were actually right.",
    1,
    "Precision measures flagged items that were correct.",
  ],
  ["API keys should be posted publicly so teammates can find them.", 0, "Keys are secrets."],
  ["Better training data can make a model fairer.", 1, "Data quality shapes fairness."],
  ["Deep learning is a kind of machine learning.", 1, "It uses many-layered neural networks."],
  ["General AI that matches people at everything already exists.", 0, "Today’s AI is narrow."],
  ["You should verify facts an AI gives you.", 1, "Check trusted sources."],
  ["Supervised learning needs labeled examples.", 1, "Labels are the right answers."],
  [
    "Pasting a classmate’s private details into a chatbot is fine.",
    0,
    "Never share others’ private info.",
  ],
  [
    "Accuracy alone can mislead on rare events.",
    1,
    "A model can score high by always guessing the common case.",
  ],
  ["Edge AI runs on your own device.", 1, "It doesn’t need the cloud."],
];
const SORTQ = [
  ["Predict a house price from labeled sales", 0],
  ["Spot spam using labeled emails", 0],
  ["Classify photos as cat or dog from labeled pictures", 0],
  ["Predict tomorrow’s temperature from past labeled data", 0],
  ["Group shoppers by similar habits (no labels)", 1],
  ["Find clusters in unlabeled songs", 1],
  ["Shrink a dataset to its key features", 1],
  ["Discover customer groups with no labels", 1],
  ["A game agent learns by earning points", 2],
  ["A robot learns to walk by trial and reward", 2],
  ["A driving simulator gives penalties for crashes", 2],
  ["A thermostat learns to save energy through rewards", 2],
];
// Mini game 1: match terms with meanings.
function MemoryGame({ onEnd }) {
  const [cards] = useState(() =>
      [...PAIRS]
        .sort(() => Math.random() - 0.5)
        .slice(0, 6)
        .flatMap((x, i) => [
          { k: i, t: x[0] },
          { k: i, t: x[1] },
        ])
        .sort(() => Math.random() - 0.5),
    ),
    [up, setUp] = useState([]),
    [mt, setMt] = useState([]),
    [mv, setMv] = useState(0),
    tm = useRef();
  useEffect(() => () => clearTimeout(tm.current), []);
  const flip = (i) => {
    if (up.length >= 2 || up.includes(i) || mt.includes(i)) return;
    const n = [...up, i];
    setUp(n);
    if (n.length == 2) {
      const m1 = mv + 1;
      setMv(m1);
      if (cards[n[0]].k == cards[n[1]].k) {
        const m2 = [...mt, ...n];
        setMt(m2);
        setUp([]);
        chime("ok");
        if (m2.length == cards.length)
          onEnd(m1 <= 9 ? 20 : m1 <= 13 ? 14 : 8, "Finished in " + m1 + " moves");
      } else {
        chime("no");
        tm.current = setTimeout(() => setUp([]), 800);
      }
    }
  };
  return html`<p className="s">Moves: ${mv}</p>
    <div className="gm">${cards.map((c, i) => {
    const sh = mt.includes(i) || up.includes(i);
    return html`<button key=${i} className=${"mc " + (mt.includes(i) ? "mt" : up.includes(i) ? "up" : "hid")} aria-label=${sh ? c.t : "Hidden card"} onClick=${() => flip(i)}>${sh ? c.t : "?"}</button>`;
  })}</div>`;
}
// Mini game 2: true or false rapid review.
function TruthGame({ onEnd }) {
  const [q] = useState(() => [...FACTS].sort(() => Math.random() - 0.5).slice(0, 8)),
    [i, setI] = useState(0),
    [sc, setSc] = useState(0),
    [a, setA] = useState(null);
  const ans = (v) => {
    if (a != null) return;
    const ok = v == q[i][1];
    setA(ok ? 1 : 0);
    if (ok) {
      setSc((s) => s + 1);
      chime("ok");
    } else chime("no");
  };
  const nx = () => {
    if (i == 7) onEnd(Math.round(sc * 2.5), sc + " of 8 correct");
    else {
      setI(i + 1);
      setA(null);
    }
  };
  return html`<p className="s">Statement ${i + 1} of 8 · Score ${sc}</p>
    <div className="sortit">${q[i][0]}</div>
    <div className="tb">
      <button disabled=${a != null} onClick=${() => ans(1)}>True</button>
      <button disabled=${a != null} onClick=${() => ans(0)}>False</button>
    </div>${a != null && html`<div className="why">
      <b>${a ? "Correct." : "Not quite."}</b> ${q[i][2]}</div>
    <button onClick=${nx}>${i == 7 ? "Finish" : "Next"}</button>`}`;
}
// Mini game 3: sort scenarios by learning type against the clock.
function SortGame({ onEnd }) {
  const [items] = useState(() => [...SORTQ].sort(() => Math.random() - 0.5)),
    [i, setI] = useState(0),
    [sc, setSc] = useState(0),
    [tl, setTl] = useState(40),
    end = useRef(false),
    scr = useRef(0);
  useEffect(() => {
    const t = setInterval(() => setTl((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (tl <= 0 && !end.current) {
      end.current = true;
      onEnd(Math.min(20, scr.current * 2), scr.current + " correct");
    }
  }, [tl]);
  const pick = (k) => {
    if (tl <= 0) return;
    if (items[i % items.length][1] == k) {
      scr.current++;
      setSc(scr.current);
      chime("ok");
    } else chime("no");
    setI(i + 1);
  };
  return tl > 0
    ? html`<p className="s">Time left: ${tl}s · Correct: ${sc}</p>
      <div className="sortit">${items[i % items.length][0]}</div>
      <div className="tb">
        <button onClick=${() => pick(0)}>Supervised</button>
        <button onClick=${() => pick(1)}>Unsupervised</button>
        <button onClick=${() => pick(2)}>Reinforcement</button>
      </div>`
    : html`<p>Time’s up.</p>`;
}
// Mini game 4: catch good prompt words in a canvas arcade.
function CatchGame({ onEnd }) {
  const cv = useRef(),
    [sc, setSc] = useState(0),
    [tl, setTl] = useState(30);
  useEffect(() => {
    const c = cv.current,
      x = c.getContext("2d"),
      s = { x: 300, items: [], s: 0, t: 30, over: false },
      G = ["context", "role", "format", "examples", "limits", "clear"],
      B = ["vague", "guess", "copy", "???", "spam"],
      col = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    let raf,
      last = performance.now(),
      sp = 0;
    const mv = (e) => {
      const r = c.getBoundingClientRect();
      s.x = clamp(((e.clientX - r.left) / r.width) * 600, 45, 555);
    };
    c.addEventListener("pointermove", mv);
    c.addEventListener("pointerdown", mv);
    const kd = (e) => {
      if (e.key == "ArrowLeft") s.x = clamp(s.x - 45, 45, 555);
      if (e.key == "ArrowRight") s.x = clamp(s.x + 45, 45, 555);
    };
    addEventListener("keydown", kd);
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!s.over) {
        s.t -= dt;
        sp -= dt;
        if (sp <= 0) {
          sp = 0.7;
          const g = Math.random() < 0.65;
          s.items.push({
            x: 40 + Math.random() * 520,
            y: -10,
            v: 90 + Math.random() * 70,
            w: g ? G[(Math.random() * G.length) | 0] : B[(Math.random() * B.length) | 0],
            g,
          });
        }
        s.items.forEach((it) => (it.y += it.v * dt));
        s.items = s.items.filter((it) => {
          if (it.y > 318 && it.y < 350 && Math.abs(it.x - s.x) < 60) {
            s.s += it.g ? 1 : -1;
            setSc(s.s);
            chime(it.g ? "ok" : "no");
            return false;
          }
          return it.y < 380;
        });
        if (s.t <= 0) {
          s.over = true;
          setTl(0);
          onEnd(clamp(s.s * 2, 0, 20), "Score " + s.s);
        } else setTl(Math.ceil(s.t));
      }
      x.fillStyle = col("--bg");
      x.fillRect(0, 0, 600, 360);
      x.font = "700 18px 'Atkinson Hyperlegible'";
      x.textAlign = "center";
      s.items.forEach((it) => {
        const t = (it.g ? "+ " : "x ") + it.w,
          w = x.measureText(t).width + 20;
        x.fillStyle = it.g ? "#E2C794" : col("--card");
        x.fillRect(it.x - w / 2, it.y - 16, w, 28);
        x.strokeStyle = col("--ink");
        x.lineWidth = 2;
        if (!it.g) x.setLineDash([5, 4]);
        x.strokeRect(it.x - w / 2, it.y - 16, w, 28);
        x.setLineDash([]);
        x.fillStyle = it.g ? "#0B2027" : col("--ink");
        x.fillText(t, it.x, it.y + 4);
      });
      x.fillStyle = col("--pri");
      x.fillRect(s.x - 50, 330, 100, 18);
      x.strokeStyle = col("--ink");
      x.lineWidth = 3;
      x.strokeRect(s.x - 50, 330, 100, 18);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", kd);
    };
  }, []);
  return html`<p className="s">Time left: ${tl}s · Score: ${sc}. Move with the mouse, your finger, or the arrow keys. Catch the + words, dodge the x words.</p>
    <canvas ref=${cv} className="arena" width="600" height="360" aria-label="Token Catch game">
    </canvas>`;
}
// The pop-up window that holds a game and awards XP.
function GameShell({ g, awarded, onClose, onEnd }) {
  const [res, setRes] = useState(null),
    end = (pts, txt) => {
      if (res) return;
      setRes({ pts, txt });
      onEnd(g[0], pts);
    },
    C = { mem: MemoryGame, truth: TruthGame, sort: SortGame, catch: CatchGame }[g[0]];
  return html`<div className="ctr" role="dialog" aria-label=${g[1]}>
      <div className="mb">
        <div className="tb" style=${{ justifyContent: "space-between" }}>
          <h2 style=${{ fontSize: "1.9rem" }}>${g[1]}</h2>
          <button className="g" onClick=${onClose}>${res ? "Close" : "Quit"}</button>
        </div>
        <${C} onEnd=${end}/>${res && html`<div className="why">
          <b>${res.txt}.</b> ${awarded ? "+" + res.pts + " XP (first play of the day for this game)." : "Nice! XP is awarded for the first play each day."}</div>`}</div>
    </div>`;
}
