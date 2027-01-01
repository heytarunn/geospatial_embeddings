(async () => {
  const [D, S] = await Promise.all([load("data/places.json"), load("data/summary.json")]);
  const map = L.map("map", { preferCanvas: true, minZoom: 3, zoomSnap: .5, maxZoom: 16, zoomControl: false }).fitBounds([[7.5, 68.5], [35.5, 97]]);
  L.control.zoom({ position: "topright" }).addTo(map); L.control.scale({ imperial: false }).addTo(map);
  const sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "Background: Esri, Maxar, Earthstar Geographics", maxZoom: 18 });
  const table = $("#inventory");
  if (S) { const tb = el("tbody"); S.rows.forEach(r => tb.append(el("tr", {}, el("th", { scope: "row", textContent: r.dataset }), el("td", { textContent: r.detail }), el("td", { textContent: r.years }), ...["chips", "tiles", "cities"].map(k => el("td", { className: "num", textContent: r[k] ? r[k].toLocaleString() : "" })), el("td", { className: "num", textContent: r.complete }), el("td", { className: "num", textContent: r.gb })))); $("tbody", table).replaceWith(tb); }
  else table.closest(".scroll").replaceWith(missing("The table of datasets is not here yet."));
  if (!D) { $("#picked").replaceChildren(missing("The places are not on the map yet.")); sat.addTo(map); return; }
  $("#count").textContent = D.places.filter(p => p.g !== "regions").length.toLocaleString();
  let base = null; if (D.base) { base = L.imageOverlay(D.base.img, D.base.bounds, { opacity: .5, attribution: "Land use: SIS-DP, NRSC/ISRO, via Bhuvan" }).addTo(map); }
  const kindCol = { chips: "#17203f", tiles: "#c4124f", cities: "#1f6fd1", regions: "#17203f" };
  const ramp = v => v == null ? "#ffffff" : v >= 20 ? "#8a0a35" : v >= 10 ? "#c4124f" : v >= 5 ? "#e8628f" : v >= 1 ? "#f6b9cd" : v > -1 ? "#ffffff" : "#1f6fd1";
  const modes = {
    kind: { f: p => kindCol[p.g], key: () => ["chips", "tiles", "cities"].map(k => [kindCol[k], KINDS[k]]) },
    land: { f: p => p.d == null ? "#ffffff" : COLOURS[p.d], key: () => [0, 1, 2, 3, 4, 6, 7].map(i => [COLOURS[i], CLASSES[i]]) },
    built: { f: p => ramp(p.c), key: () => [["#8a0a35", "20 points or more"], ["#c4124f", "10 to 20"], ["#e8628f", "5 to 10"], ["#f6b9cd", "1 to 5"], ["#ffffff", "Little change"], ["#1f6fd1", "Less built-up"]] } };
  const on = new Set(["chips", "tiles", "cities", "regions"]), dots = L.layerGroup().addTo(map), squares = L.layerGroup().addTo(map), marks = [];
  const box = p => [[p.b[0], p.b[1]], [p.b[2], p.b[3]]];
  D.places.forEach(p => {
    if (p.g === "regions") { p.m = L.rectangle(box(p), { color: "#17203f", weight: 1.5, dashArray: "6 5", fill: false, interactive: false }).bindTooltip(p.n, { permanent: true, direction: "top", className: "rg" }); return; }
    p.m = L.circleMarker([(p.b[0] + p.b[2]) / 2, (p.b[1] + p.b[3]) / 2], { radius: 4.5, weight: 1, color: "#fff", fillOpacity: 1 }).on("click", () => pick(p)).bindTooltip(p.n); });
  const mode = $("#mode"), legend = $("#legend");
  function paint() { const m = modes[mode.value]; dots.clearLayers(); D.places.forEach(p => { if (!on.has(p.g)) return; if (p.g !== "regions") { const c = m.f(p); p.m.setStyle({ fillColor: c, color: c === "#ffffff" ? "#55608a" : "#fff" }); } dots.addLayer(p.m); });
    legend.replaceChildren(...m.key().map(([c, t]) => { const i = el("i"); i.style.background = c; return el("li", {}, i, t); })); zoomed(); }
  function zoomed() { const z = map.getZoom(); squares.clearLayers(); if (z >= 9) sat.addTo(map); else sat.remove(); if (base) base.setOpacity(z >= 9 ? 0 : .5);
    if (z < 10) return; const v = map.getBounds().pad(.2); D.places.filter(p => p.g !== "regions" && on.has(p.g) && v.intersects(box(p))).slice(0, 400).forEach(p => { if (p.t) squares.addLayer(L.imageOverlay(`img/thumb/${p.id}.webp`, box(p), { alt: p.n })); squares.addLayer(L.rectangle(box(p), { color: "#fff", weight: 2, fillOpacity: 0 }).on("click", () => pick(p))); }); }
  function pick(p, quiet) { const box_ = $("#picked"), f = p.t ? el("figure", {}, el("img", { src: `img/thumb/${p.id}.webp`, alt: `Sentinel-2 image of ${p.n}`, width: 256, height: 256 }), el("figcaption", { textContent: `Sentinel-2, ${D.thumb_year}, natural colour. 2.56 km across.` })) : null;
    const c = p.c == null ? null : el("p", { textContent: Math.abs(p.c) < 1 ? `Built-up area hardly changed between ${D.years[0]} and ${D.years[1]}, according to Esri.` : `Built-up area went from ${p.b0.toFixed(0)}% to ${(p.b0 + p.c).toFixed(0)}% between ${D.years[0]} and ${D.years[1]}, according to Esri.` });
    box_.replaceChildren(el("h2", { textContent: p.n }), el("p", { textContent: `${KINDS[p.g].replace(/s$/, "")}, ${((p.b[0] + p.b[2]) / 2).toFixed(3)}° N, ${((p.b[1] + p.b[3]) / 2).toFixed(3)}° E` }), f, p.s ? el("div", {}, el("strong", { textContent: `Land cover ${D.years[1]}, Esri` }), shareBar(p.s)) : null, c, p.x ? el("p", {}, el("a", { className: "go", href: `places.html#${p.id}`, textContent: "Compare images and embeddings" })) : null);
    if (!quiet && matchMedia("(max-width:900px)").matches) box_.scrollIntoView({ block: "start" }); }
  document.querySelectorAll(".kinds button").forEach(b => b.onclick = () => { const k = b.value; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute("aria-pressed", on.has(k)); paint(); });
  mode.onchange = paint; map.on("moveend", zoomed); paint();
  const first = D.places.find(p => p.x && p.g === "cities") || D.places.find(p => p.t); if (first) pick(first, true);
})();
