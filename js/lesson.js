/* lesson.js: Learning-object panels, checks (quiz types), and the icons. */
/* ---------- lesson UI ---------- */
// Makes text words rise in one by one.
function Rise({ text, calm, max = 70 }) {
  const ws = String(text).split(" ");
  return html`${ws.map((w, i) => html`<span key=${i} className="w" style=${{ animationDelay: calm ? "0s" : Math.min(i, max) * 0.025 + "s" }}>${w}${" "}</span>`)}`;
}
// One comprehension check: multiple choice, ordering, or sorting.
function Check({ c, hints, onHint, onAns, onDone, rt, calm }) {
  const [tries, setTries] = useState(0),
    [sel, setSel] = useState(null),
    [off, setOff] = useState([]),
    [ok, setOk] = useState(false),
    [seq, setSeq] = useState([]),
    [si, setSi] = useState(0),
    [msg, setMsg] = useState(""),
    [items] = useState(() => (c.order ? [...c.order].sort(() => Math.random() - 0.5) : [])),
    [sit] = useState(() => (c.sort ? [...c.sort.it].sort(() => Math.random() - 0.5) : []));
  const good = () => {
      setOk(true);
      chime("ok");
      onAns();
    },
    bad = (m) => {
      setTries((t) => t + 1);
      chime("no");
      setMsg(m);
    };
  const pick = (k) => {
    if (ok) return;
    setSel(k);
    if (k == c.a) {
      setMsg("");
      good();
    } else bad("Not quite. Try again.");
  };
  const ord = (it) => {
    if (ok || seq.includes(it)) return;
    if (it == c.order[seq.length]) {
      const n = [...seq, it];
      setSeq(n);
      setMsg("");
      if (n.length == c.order.length) good();
    } else {
      setSeq([]);
      bad("That’s not the next step. Start again.");
    }
  };
  const sp = (b) => {
    if (ok) return;
    if (sit[si][1] == b) {
      setMsg("");
      if (si + 1 >= sit.length) good();
      else {
        setSi(si + 1);
        chime("ok");
      }
    } else bad("Not that one. Think again.");
  };
  const hint = () => {
    const w = c.o.findIndex((_, i) => i != c.a && !off.includes(i));
    if (w >= 0) {
      setOff([...off, w]);
      onHint();
    }
  };
  return html`<h3 style=${{ fontSize: "1.5rem", margin: "6px 0 10px" }}>
      <${Rise} text=${c.q} calm=${calm}/>
    </h3>
${c.o && c.o.map((o, k) => html`<button key=${k + "-" + tries} className=${"opt" + (ok && k == c.a ? " ok" : sel == k && !ok ? " no" : "")} disabled=${ok || off.includes(k)} onClick=${() => pick(k)}>${o}</button>`)}
${c.order && html`<p className="s">Tap the steps in the right order. Chosen: ${seq.length} of ${c.order.length}</p>
  <ol>${seq.map((x) => html`<li key=${x}>${x}</li>`)}</ol>${items.filter((x) => !seq.includes(x)).map((x) => html`<button key=${x + tries} className="opt" onClick=${() => ord(x)}>${x}</button>`)}`}
${c.sort && !ok && html`<p className="s">Item ${si + 1} of ${sit.length}</p>
  <div className="sortit">${sit[si][0]}</div>
  <div className="tb">${c.sort.b.map((b, k) => html`<button key=${k} onClick=${() => sp(k)}>${b}</button>`)}</div>`}
${msg && !ok && html`<p role="alert">
    <b>${msg}</b>
  </p>`}
${tries >= 2 && !ok && rt && html`<div className="key">
    <b>Quick review:</b> ${rt}</div>`}
${!ok && c.o && c.o.length > 2 && hints > 0 && html`<button className="g" onClick=${hint}>Use a hint (${hints} left)</button>`}
${ok && html`<div className="why">
    <b>Correct!</b> ${c.w}</div>
  <button onClick=${onDone}>Continue</button>`}`;
}
// The floating panel for a learning object or the great tree.
function Station({ mi, m, idx, set, hints, onHint, onAns, onPass, onClose }) {
  const tree = idx == 3,
    o = tree ? null : m.O[idx],
    [step, setStep] = useState(tree ? "quiz" : "learn"),
    [txt, setTxt] = useState(set.mode == "text" || set.mode == "mixed"),
    [ci, setCi] = useState(0),
    calm = CALM,
    rec = NARRATION[mi] && NARRATION[mi][idx];
  const say = () => speak(o.t + ". " + o.b.join(" ") + " Key idea: " + o.k, set, rec);
  useEffect(() => {
    if (!tree && set.mode == "audio") say();
    return stopSpeech;
  }, []);
  const showF = set.mode == "visual" || set.mode == "mixed",
    showA = set.mode == "audio" || set.mode == "mixed";
  const head = tree
    ? step == "quiz"
      ? "Great tree review " + (ci + 1) + " of 3"
      : "Great tree mission"
    : "Learning object " + (idx + 1) + " of 3";
  return html`<div className="fp" ref=${PANEL} role="dialog" aria-label=${head}>
      <div className="mb">
        <div className="tb" style=${{ justifyContent: "space-between" }}>
          <span className="pill">${head}</span>
          <button className="g" onClick=${onClose}>Back to the forest</button>
        </div>
${
  step == "learn"
    ? html`<h2 style=${{ margin: "14px 0 2px", fontSize: "1.9rem" }}>${o.t}</h2>
      <p className="cov">Covers: ${o.cov}</p>
${showF && html`<div className="flow" aria-label="Diagram">${o.f.map((x, i) => html`<${React.Fragment} key=${i}>
      <span className="fl">${x}</span>${i < o.f.length - 1 && html`<span className="ar" aria-hidden="true">
      </span>`}<//>`)}</div>`}
<div className="tb" style=${{ margin: "8px 0" }}>${showA && html`<button className="g" onClick=${say}>Listen</button>
  <button className="g" onClick=${stopSpeech}>Stop</button>`}${set.mode != "text" && set.mode != "mixed" && html`<button className="g" onClick=${() => setTxt(!txt)}>${txt ? "Hide text" : "Show text"}</button>`}</div>
${txt && html`<ul className="pts">${o.b.map((b, i) => html`<li key=${i}>
      <${Rise} text=${b} calm=${calm}/>
    </li>`)}</ul>`}<div className="key">
    <b>Key idea:</b> <${Rise} text=${o.k} calm=${calm}/>
  </div>
  <button onClick=${() => {
        stopSpeech();
        setStep("check");
      }}>I’m ready for the check</button>`
    : step == "check"
      ? html`<${Check} c=${o.c} hints=${hints} onHint=${onHint} onAns=${onAns} rt=${o.k} calm=${calm} onDone=${() => onPass(idx, false)}/>
        <p>
          <button className="g" onClick=${() => setStep("learn")}>Review the lesson</button>
        </p>`
      : step == "quiz"
        ? html`${ci == 0 && html`<p className="s">The great tree asks three review questions about ${m.reg}. Answer them all to finish this region.</p>`}<${Check} key=${ci} c=${m.T[ci]} hints=${hints} onHint=${onHint} onAns=${onAns} calm=${calm} onDone=${() => (ci < 2 ? setCi(ci + 1) : setStep("mission"))}/>`
        : html`<h2 style=${{ margin: "14px 0 6px", fontSize: "1.9rem" }}>Your mission</h2>
          <span className="pill">${m.lvl} practice</span>
          <p>${m.act}</p>${m.car && html`<div className="key">
            <b>Career connections:</b> ${m.car}</div>`}<p className="s">Missions happen outside the game. Mark it done when you’ve finished for bonus XP, or come back to it later.</p>
          <div className="tb">
            <button onClick=${() => onPass(3, true)}>I did it (+25 XP)</button>
            <button className="g" onClick=${() => onPass(3, false)}>Finish for now</button>
          </div>`
}</div>
</div>`;
}
// A placeholder box that shows an image when one is set in config.js.
function Slot({ src, label }) {
  return html`<div className="slot">${src ? html`<img src=${src} alt=${label}/>` : html`<span>${label}<br/>
        <small>Image placeholder</small>
      </span>`}</div>`;
}
const Moon = () =>
  html`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M21 14.5A9 9 0 0 1 9.5 3a9 9 0 1 0 11.5 11.5z"/>
    </svg>`;
const Sun = () =>
  html`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="5" fill="currentColor"/>
      <path stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>
    </svg>`;
