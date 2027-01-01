const $ = (s, el = document) => el.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };
const load = async p => { try { const r = await fetch(p); return r.ok ? await r.json() : null; } catch { return null; } };
const CLASSES = ["Water", "Trees", "Rangeland", "Flooded vegetation", "Crops", "Shrub", "Built-up", "Bare", "Snow"];
const COLOURS = ["#2a78d6", "#1b7a3d", "#b8a07a", "#5fb8a8", "#e8c95a", "#cfb98f", "#d03b3b", "#8d8b84", "#c9e3f5"];
const KINDS = { chips: "Chips", tiles: "Tiles", cities: "City squares", regions: "256 km regions" };
const missing = what => { const d = el("div", { className: "missing" }); d.append(el("p", {}, el("strong", { textContent: what })), el("p", { textContent: "This part is made from the files on Google Drive. Run notebook 29 in Colab to create it. If the notebook has already run, open the site through a web address: browsers block data files when a page is opened straight from a folder." })); return d; };
const shareBar = s => { const w = el("div"), b = el("div", { className: "shares" }), k = el("div", { className: "key" });
  s.map((v, i) => [v, i]).filter(x => x[0] >= 1).sort((a, b) => b[0] - a[0]).forEach(([v, i]) => { const p = el("span", { title: `${CLASSES[i]} ${v.toFixed(0)}%` }); p.style.cssText = `width:${v}%;background:${COLOURS[i]}`; b.append(p); const t = el("i"); t.style.background = COLOURS[i]; k.append(el("span", {}, t, `${CLASSES[i]} ${v.toFixed(0)}%`)); }); w.append(b, k); return w; };
