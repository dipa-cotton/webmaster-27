/* certificate.js: Certificate drawing and the certificate page. */
/* ---------- certificate ---------- */
const loadImg = (src) =>
  new Promise((r) => {
    const i = new Image();
    i.onload = () => r(i);
    i.onerror = () => r(null);
    i.src = src;
  });
function wrapTxt(x, t, mw) {
  const ws = t.split(" "),
    ls = [];
  let l = "";
  ws.forEach((w) => {
    const n = l ? l + " " + w : w;
    if (x.measureText(n).width > mw && l) {
      ls.push(l);
      l = w;
    } else l = n;
  });
  if (l) ls.push(l);
  return ls;
}
// Draws the certificate onto a canvas. Change layout, colors, and wording here.
async function drawCert(cv, name, opt) {
  try {
    await Promise.all([
      document.fonts.load("700 80px Fredoka"),
      document.fonts.load("400 28px 'Atkinson Hyperlegible'"),
      document.fonts.load("700 28px 'Atkinson Hyperlegible'"),
    ]);
  } catch (e) {}
  const W = 1600,
    H = 1130;
  cv.width = W;
  cv.height = H;
  const x = cv.getContext("2d");
  x.fillStyle = "#F6F1D1";
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#70B59D";
  x.globalAlpha = 0.3;
  for (let i = 0; i < 24; i++) {
    const tx = 110 + i * 62,
      th = 50 + ((i * 37) % 55);
    x.beginPath();
    x.moveTo(tx - 30, H - 100);
    x.lineTo(tx, H - 100 - th - 45);
    x.lineTo(tx + 30, H - 100);
    x.closePath();
    x.fill();
  }
  x.globalAlpha = 1;
  x.strokeStyle = "#29604B";
  x.lineWidth = 16;
  x.strokeRect(48, 48, W - 96, H - 96);
  x.strokeStyle = "#70B59D";
  x.lineWidth = 5;
  x.strokeRect(82, 82, W - 164, H - 164);
  [
    [82, 82],
    [W - 82, 82],
    [82, H - 82],
    [W - 82, H - 82],
  ].forEach((p) => {
    x.fillStyle = "#E2C794";
    x.beginPath();
    x.arc(p[0], p[1], 20, 0, TAU);
    x.fill();
    x.strokeStyle = "#29604B";
    x.lineWidth = 4;
    x.stroke();
  });
  x.textAlign = "center";
  x.fillStyle = "#29604B";
  x.font = "700 30px 'Atkinson Hyperlegible'";
  x.fillText("A I   E X P E D I T I O N", W / 2, 172);
  x.font = "700 104px Fredoka";
  x.fillText("Certificate of Completion", W / 2, 290);
  x.fillStyle = "#0B2027";
  x.font = "400 34px 'Atkinson Hyperlegible'";
  x.fillText("This certifies that", W / 2, 372);
  let fs = 120;
  x.font = "700 " + fs + "px Fredoka";
  while (x.measureText(name).width > 1200 && fs > 48) {
    fs -= 4;
    x.font = "700 " + fs + "px Fredoka";
  }
  x.fillStyle = "#29604B";
  x.fillText(name, W / 2, 495);
  x.strokeStyle = "#E2C794";
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(W / 2 - 560, 525);
  x.lineTo(W / 2 + 560, 525);
  x.stroke();
  x.fillStyle = "#0B2027";
  x.font = "400 34px 'Atkinson Hyperlegible'";
  x.fillText("has completed the AI Expedition core curriculum, covering:", W / 2, 590);
  x.textAlign = "left";
  x.font = "700 26px 'Atkinson Hyperlegible'";
  MODS.slice(0, 6).forEach((m, i) => {
    const cx = i < 3 ? 250 : 850,
      cy = 650 + (i % 3) * 42;
    x.fillStyle = "#E2C794";
    x.beginPath();
    x.arc(cx - 24, cy - 9, 9, 0, TAU);
    x.fill();
    x.fillStyle = "#0B2027";
    x.fillText(i + 1 + ". " + m.t, cx, cy);
  });
  x.textAlign = "center";
  let yy = 815;
  if (opt.length) {
    x.font = "700 26px 'Atkinson Hyperlegible'";
    x.fillStyle = "#29604B";
    wrapTxt(x, "Specializations: " + opt.join(", "), 1200)
      .slice(0, 2)
      .forEach((l) => {
        x.fillText(l, W / 2, yy);
        yy += 36;
      });
  }
  const cy = 960;
  x.fillStyle = "#E2C794";
  x.beginPath();
  x.arc(W / 2, cy, 78, 0, TAU);
  x.fill();
  x.strokeStyle = "#29604B";
  x.lineWidth = 8;
  x.stroke();
  x.lineWidth = 3;
  x.beginPath();
  x.arc(W / 2, cy, 64, 0, TAU);
  x.stroke();
  const im = ASSETS.seal ? await loadImg(ASSETS.seal) : null;
  if (im) {
    x.save();
    x.beginPath();
    x.arc(W / 2, cy, 60, 0, TAU);
    x.clip();
    x.drawImage(im, W / 2 - 60, cy - 60, 120, 120);
    x.restore();
  } else {
    x.fillStyle = "#0B2027";
    x.font = "700 30px Fredoka";
    x.fillText("CORE", W / 2, cy - 4);
    x.font = "700 22px Fredoka";
    x.fillText("COMPLETE", W / 2, cy + 26);
  }
  x.strokeStyle = "#29604B";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(190, 990);
  x.lineTo(520, 990);
  x.moveTo(1080, 990);
  x.lineTo(1410, 990);
  x.stroke();
  x.fillStyle = "#0B2027";
  x.font = "700 34px Fredoka";
  x.fillText(
    new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }),
    355,
    975,
  );
  x.fillText("Wren", 1245, 975);
  x.font = "400 24px 'Atkinson Hyperlegible'";
  x.fillText("Date awarded", 355, 1024);
  x.fillText("Expedition guide", 1245, 1024);
}
// The certificate page: name box, preview, and download button.
function CertPage({ S, upd, ok, flash }) {
  const [nm, setNm] = useState(S.certName || ""),
    cv = useRef(),
    opt = MODS.filter((m, i) => i >= 6 && isDone(S, i)).map((m) => m.t.replace("AI in ", "")),
    key = opt.join("|");
  useEffect(() => {
    if (ok && cv.current) drawCert(cv.current, nm.trim() || "Your Name", opt);
  }, [nm, ok, key]);
  const dl = async () => {
    const n = nm.trim();
    if (!n) return;
    upd((s) => {
      s.certName = n;
    });
    await drawCert(cv.current, n, opt);
    cv.current.toBlob(async (b) => {
      let done = false;
      const fname = "AI-Expedition-Certificate-" + n.replace(/[^\w]+/g, "-") + ".png";
      try {
        const d = window.claude && (await claude.use("downloads"));
        if (d) {
          await d.save({ filename: fname, data: b });
          done = true;
          flash("Certificate saved");
        }
      } catch (e) {
        if (e && e.code == "declined") done = true;
      }
      if (!done) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b);
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        flash("Certificate downloaded");
      }
    }, "image/png");
  };
  if (!ok)
    return html`<section className="hero">
        <h1>Your certificate</h1>
        <p>Finish all six core modules to earn it. You’ve completed ${coreN(S)} of 6 so far.</p>
      </section>
      <section className="card">
        <div className="m" style=${{ height: 16 }}>
          <i style=${{ width: (coreN(S) / 6) * 100 + "%" }}/>
        </div>
        <p className="s">Modules 1 to 6 are the core trail. Optional specializations will be listed on your certificate too.</p>
      </section>`;
  return html`<section className="hero">
      <h1>Your certificate</h1>
      <p>Congratulations, explorer! Type your name exactly how you want it to appear, then download.</p>
    </section>
<section className="card">
    <label htmlFor="cn">
      <b>Name on certificate</b>
    </label>
    <div className="tb" style=${{ margin: "8px 0 14px" }}>
      <input id="cn" type="text" value=${nm} maxLength="40" placeholder="Your full name" onChange=${(e) => setNm(e.target.value)} style=${{ flex: 1, minWidth: 200 }}/>
      <button disabled=${!nm.trim()} onClick=${dl}>Download certificate</button>
    </div>
    <canvas ref=${cv} className="cert" aria-label=${"Certificate of completion for " + (nm.trim() || "your name")}>
    </canvas>
    <p className="s">Saved as a PNG image you can print or share. ${opt.length ? "It lists your " + opt.length + " specialization" + (opt.length > 1 ? "s" : "") + "." : "Finish optional modules and download again to list them."}</p>
  </section>`;
}
