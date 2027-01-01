(async () => {
  const D = await load("data/details.json"), root = $("#places");
  if (!D) { root.replaceChildren(missing("The images are not here yet.")); return; }
  const ids = Object.keys(D.places), layer = Object.fromEntries(D.layers.map(l => [l.id, l])), A = $("#a"), B = $("#b"), yr = $("#year"), sw = $("#swipe"), ia = $("#ia"), ib = $("#ib");
  let id = null, cut = 50, timer = null;
  const src = (l, y) => `img/p/${id}/${l}_${y}.${layer[l].ext}`, has = (l, y) => (D.places[id].have[l] || []).includes(y);
  ids.forEach(k => { const p = D.places[k]; $("#mosaic").append(el("li", {}, el("a", { href: "#" + k }, el("img", { src: `img/thumb/${k}.webp`, alt: "", loading: "lazy", width: 256, height: 256 }), el("b", { textContent: p.n }), el("small", { textContent: p.why })))); });
  function show() { const y = +yr.value, p = D.places[id]; $("#yout").textContent = y;
    [[ia, A], [ib, B]].forEach(([im, s]) => { const l = s.value, ok = has(l, y); im.hidden = !ok; if (ok) { im.src = src(l, y); im.alt = `${layer[l].name}, ${p.n}, ${y}`; } im.className = layer[l].px ? "px" : ""; });
    $("#ta").textContent = layer[A.value].name + (has(A.value, y) ? "" : ": no image"); $("#tb").textContent = layer[B.value].name + (has(B.value, y) ? "" : ": no image");
    $("#about").replaceChildren(...[...new Set([A.value, B.value])].map(l => el("p", {}, el("strong", { textContent: layer[l].name + ". " }), layer[l].note)));
    $("#strip").replaceChildren(...D.years.filter(v => has(B.value, v)).map(v => { const b = el("button", { type: "button", onclick: () => { yr.value = v; show(); } }, el("img", { src: src(B.value, v), alt: `${layer[B.value].name} ${v}`, className: layer[B.value].px ? "px" : "" }), el("span", { textContent: v })); b.setAttribute("aria-current", v === y); return el("li", {}, b); })); $("#striph").textContent = `${layer[B.value].name}, every year`; }
  function setCut(v) { cut = Math.max(0, Math.min(100, v)); ib.style.clipPath = `inset(0 0 0 ${cut}%)`; ia.style.clipPath = `inset(0 ${100 - cut}% 0 0)`; $("#bar").style.left = cut + "%"; sw.setAttribute("aria-valuenow", Math.round(cut)); }
  function open_(k, jump) { if (!D.places[k]) k = ids[0]; id = k; const p = D.places[k]; $("#pname").textContent = p.n; $("#pwhy").textContent = p.why; $("#pmap").href = `https://www.google.com/maps/@?api=1&map_action=map&center=${p.lat},${p.lon}&zoom=15&basemap=satellite`;
    $("#pshare").replaceChildren(el("strong", { textContent: `Land cover ${D.years.at(-1)}, Esri` }), shareBar(p.s)); document.querySelectorAll("#mosaic a").forEach(a => a.setAttribute("aria-current", a.hash === "#" + k));
    const m = p.months || []; $("#monthly").hidden = !m.length; $("#months").replaceChildren(...m.map(v => el("li", {}, el("img", { src: `img/p/${k}/month_${v}.webp`, alt: "", loading: "lazy" }), el("span", { textContent: new Date(2000, v - 1).toLocaleString("en", { month: "long" }) })))); const both = D.years.filter(y => has(A.value, y) && has(B.value, y)); if (both.length && !both.includes(+yr.value)) yr.value = both.at(-1); show(); if (jump) $("#places").scrollIntoView(); }
  D.layers.forEach(l => [A, B].forEach(s => s.append(el("option", { value: l.id, textContent: l.name })))); A.value = "s2"; B.value = layer.alphaearth ? "alphaearth" : D.layers[1].id;
  yr.min = D.years[0]; yr.max = D.years.at(-1); yr.value = D.years.at(-2); A.onchange = B.onchange = yr.oninput = show;
  const move = e => { const r = sw.getBoundingClientRect(); setCut(100 * (e.clientX - r.left) / r.width); }; sw.onpointerdown = e => { sw.setPointerCapture(e.pointerId); move(e); sw.onpointermove = move; }; sw.onpointerup = sw.onpointercancel = () => sw.onpointermove = null;
  sw.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { e.preventDefault(); setCut(cut + d); } };
  $("#play").onclick = e => { if (timer) { clearInterval(timer); timer = null; e.target.textContent = "Play years"; return; } e.target.textContent = "Pause"; timer = setInterval(() => { yr.value = +yr.value >= +yr.max ? yr.min : +yr.value + 1; show(); }, 900); };
  $("#myear").textContent = D.month_year; addEventListener("hashchange", () => open_(location.hash.slice(1), true)); setCut(50); open_(location.hash.slice(1) || ids[0], !!location.hash);
})();
