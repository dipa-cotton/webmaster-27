/* config.js: EDIT THIS to add images, models, and narration. */
/* =================== PLACEHOLDERS: EDIT THESE =================== */
/* Images: paste a data URI like "data:image/png;base64,AAAA..." (published pages block remote URLs). Blank = empty placeholder box.
   creature[] and rock[] have 12 slots, in module order (Modules 1 to 12). */
const ASSETS = {
  guide: "" /* guide character portrait (HUD) */,
  seal: "" /* optional logo drawn on the certificate */,
  creature: ["", "", "", "", "", "", "", "", "", "", "", ""],
  rock: ["", "", "", "", "", "", "", "", "", "", "", ""],
};
/* Forest clearing models (optional): one data URI per module of a .glb, .gltf, .obj or .stl file, all in CLEARING_FORMAT.
   Blank = the clearing is generated automatically. A model is added as decoration inside the clearing. */
const CLEARING_MODELS = ["", "", "", "", "", "", "", "", "", "", "", ""],
  CLEARING_FORMAT = "glb",
  MODEL_SCALE = 1,
  MODEL_OFFSET = [0, 0, 0],
  STL_ROT_X = -Math.PI / 2;
/* Narration recordings: data URIs (mp3/ogg), NARRATION[module][object 0..2]. Blank = Claude voice (if available) or the browser voice. */
const NARRATION = Array.from({ length: 12 }, () => ["", "", ""]);
/* ================================================================ */
