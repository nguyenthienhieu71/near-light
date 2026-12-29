import './style.css';
import LINES from './lines.json';
import { LY_PER_PC, aberrate, doppler, firstLight, gamma, magnitude, moment, shortfall, speed, trip, visible, type Trip } from './relativity';
import { Sky, unpack, type Star } from './sky';
import { EXTRA, LABELS, PLACES, SUN, position, type PlaceId } from './places';
import { add, cross, dot, scale, sub, unit, type V3 } from './vec';
import { current, num, paint, percent, setLang, sig, t, type Key } from './words';

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body, canvas = $<HTMLCanvasElement>('#sky'), tags = $<HTMLCanvasElement>('#tags'), pen = tags.getContext('2d')!;
const slide = $<HTMLInputElement>('#slide'), where = $<HTMLSelectElement>('#where'), say = $('#say'), end = $('#end');
const SECONDS = 76, FASTEST = 6.2;         // how long a journey takes to watch; top rapidity in free flight

const fail = () => { const p = document.createElement('p'); p.className = 'fail'; p.textContent = t('fail'); body.append(p); };

async function start() {
  paint();
  const res = await fetch('./stars.bin');
  if (!res.ok) throw new Error(`stars.bin: ${res.status}`);
  const catalogue = unpack(await res.arrayBuffer());
  const stars: Star[] = [...catalogue, SUN, ...Object.values(EXTRA)];
  const sky = new Sky(canvas, stars, LINES.pairs);
  const names = LINES.names as Record<string, number>;
  const starOf = (id: PlaceId): Star => { const s = PLACES.find((p) => p.id === id)!.star; return s in EXTRA ? EXTRA[s as keyof typeof EXTRA] : catalogue[names[s]]; };

  /* ---------- state ---------- */
  let mode: 'intro' | 'trip' | 'free' = 'intro', dest: PlaceId = 'betelgeuse';
  let route: Trip, goal: V3, go: V3, up0: V3, right0: V3;
  let tau = 0, playing = false, wanted = 0, rapidity = 0, clock = 0;
  let yaw = 0, pitch = 0, yawTo = 0, pitchTo = 0, zoom = 1, zoomTo = 1;
  let lines = 0.5, linesTo = 0.5;
  const fx: [number, number, number] = [1, 1, 1], told = new Set<string>();

  function aim(id: PlaceId) {
    dest = id; where.value = id;
    const s = starOf(id), p = position(s), d = Math.hypot(...p);
    // stop where the star is dazzling but still a point, never inside it
    const stop = Math.max(3e-5, 10 * 10 ** ((-14 - s.M) / 5));
    go = unit(p); goal = scale(go, d - stop);
    route = trip((d - stop) * LY_PER_PC);
    right0 = unit(cross(go, [0, 0, 1])); up0 = cross(right0, go);
  }

  /* ---------- telling the story ---------- */
  let hush = 0;
  function tell(k: Key, vars: Record<string, string> = {}, ms = 8500) {
    if (told.has(k)) return;
    told.add(k); say.textContent = t(k, vars); say.classList.add('on');
    clearTimeout(hush); hush = window.setTimeout(() => say.classList.remove('on'), ms);
  }
  const span = (years: number) => (years < 1.5 ? t('d', { n: num(years * 365.25) }) : t('y', { n: sig(years) }));

  function finish() {
    playing = false; say.classList.remove('on');
    const ly = route.distance, m = magnitude(SUN.M, ly / LY_PER_PC);
    $('#end-h').textContent = t('end.h', { a: span(route.shipYears) });
    $('#end-p').textContent = t('end.p', { b: span(route.earthYears), p: t(`p.${dest}`), m: num(m, 1), see: t(m > 6 ? 'end.no' : 'end.yes'), l: span(ly) });
    end.hidden = false; buttons();
  }
  function set(m: 'trip' | 'free', id = dest) {
    mode = m; body.classList.remove('intro'); body.classList.toggle('free', m === 'free');
    aim(id); told.clear(); end.hidden = true; say.classList.remove('on');
    tau = 0; playing = m === 'trip'; zoomTo = 1; face(false);
    if (m === 'free') { wanted = rapidity; tell('s.free'); }
    buttons();
  }
  function face(back: boolean) { yawTo = Math.round((yawTo - (back ? Math.PI : 0)) / (2 * Math.PI)) * 2 * Math.PI + (back ? Math.PI : 0); pitchTo = 0; buttons(); }
  const facing = () => Math.cos(yawTo) * Math.cos(pitchTo) > 0;
  function buttons() {
    document.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    document.querySelectorAll<HTMLElement>('[data-fx]').forEach((b) => b.setAttribute('aria-pressed', String(!!fx[+b.dataset.fx!])));
    $('#lines').setAttribute('aria-pressed', String(linesTo > 0));
    body.classList.toggle('paused', !playing);
    $('#play').setAttribute('aria-label', t(playing ? 'pause' : 'play'));
    slide.setAttribute('aria-label', t(mode === 'free' ? 'slide.free' : 'slide.trip'));
    $('#turn').textContent = t(facing() ? 'look.back' : 'look.front');
  }

  /* ---------- controls ---------- */
  const fill = () => { where.replaceChildren(...PLACES.map((p) => { const o = document.createElement('option'); o.value = p.id; o.textContent = `${t(`p.${p.id}`)}, ${t('ly', { n: sig(Math.hypot(...position(starOf(p.id))) * LY_PER_PC) })}`; return o; })); where.value = dest; };
  const words = () => { paint(); fill(); buttons(); $('#lang').setAttribute('aria-label', t('lang')); if (!end.hidden) finish(); };
  $('#lang').onclick = () => { setLang(current() === 'vi' ? 'en' : 'vi'); words(); say.classList.remove('on'); };
  $('#go-trip').onclick = () => { set('trip'); canvas.focus({ preventScroll: true }); };
  $('#go-free').onclick = () => { set('free'); slide.focus({ preventScroll: true }); };
  document.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => { b.onclick = () => set(b.dataset.mode as 'trip' | 'free'); });
  document.querySelectorAll<HTMLElement>('[data-fx]').forEach((b) => { b.onclick = () => { fx[+b.dataset.fx!] = fx[+b.dataset.fx!] ? 0 : 1; buttons(); }; });
  $('#lines').onclick = () => { linesTo = linesTo ? 0 : 0.5; buttons(); };
  $('#turn').onclick = () => face(facing());
  where.onchange = () => set(mode === 'free' ? 'free' : 'trip', where.value as PlaceId);
  const toggle = () => { if (mode !== 'trip') return; if (tau >= route.shipYears) { set('trip'); return; } playing = !playing; buttons(); };
  $('#play').onclick = toggle;
  $('#home').onclick = () => { end.hidden = true; face(true); zoomTo = 0.6; };
  $('#again').onclick = () => { end.hidden = true; where.focus(); try { where.showPicker(); } catch { /* not every browser opens it for us */ } };
  slide.oninput = () => {
    const k = +slide.value / 1000;
    if (mode === 'free') wanted = k * FASTEST;
    else { tau = k * route.shipYears; end.hidden = true; told.clear(); told.add('s.start'); say.classList.remove('on'); if (tau >= route.shipYears) finish(); }
  };

  const held = new Map<number, [number, number]>();
  let fov = 1.2;
  canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); held.set(e.pointerId, [e.clientX, e.clientY]); };
  canvas.onpointerup = canvas.onpointercancel = (e) => { held.delete(e.pointerId); buttons(); };
  canvas.onpointermove = (e) => {
    const was = held.get(e.pointerId);
    if (!was) return;
    if (held.size === 2) {
      const other = [...held].find(([id]) => id !== e.pointerId)![1];
      const a = Math.hypot(was[0] - other[0], was[1] - other[1]), b = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      zoomTo = clamp(zoomTo * a / Math.max(b, 1), 0.05, 1.6);
    } else {
      const k = fov / innerHeight;
      yawTo -= (e.clientX - was[0]) * k; pitchTo = clamp(pitchTo + (e.clientY - was[1]) * k, -1.5, 1.5);
    }
    held.set(e.pointerId, [e.clientX, e.clientY]);
  };
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo = clamp(zoomTo * Math.exp(e.deltaY * 0.0011), 0.05, 1.6); }, { passive: false });
  canvas.onkeydown = (e) => {
    const k = fov * 0.12;
    if (e.key === 'ArrowLeft') yawTo -= k; else if (e.key === 'ArrowRight') yawTo += k;
    else if (e.key === 'ArrowUp') pitchTo = clamp(pitchTo + k, -1.5, 1.5); else if (e.key === 'ArrowDown') pitchTo = clamp(pitchTo - k, -1.5, 1.5);
    else if (e.key === '+' || e.key === '=') zoomTo = clamp(zoomTo / 1.2, 0.05, 1.6); else if (e.key === '-') zoomTo = clamp(zoomTo * 1.2, 0.05, 1.6);
    else if (e.key === ' ') toggle(); else return;
    e.preventDefault(); buttons();
  };

  /* ---------- names on the sky ---------- */
  const marked = Object.keys(LABELS).filter((n) => n in names).map((n) => ({ star: catalogue[names[n]], text: () => (current() === 'vi' ? LABELS[n] : n) }));
  function label(ship: V3, cam: { right: V3; up: V3; ahead: V3 }) {
    const w = sky.w, h = sky.h, d = sky.px;
    if (tags.width !== Math.round(w * d) || tags.height !== Math.round(h * d)) { tags.width = Math.round(w * d); tags.height = Math.round(h * d); }
    pen.setTransform(d, 0, 0, d, 0, 0); pen.clearRect(0, 0, w, h);
    if (mode === 'intro') return;
    const boxes: number[][] = [], tan = Math.tan(fov / 2);
    const put = (s: Star, text: string, main: boolean) => {
      const r = sub(position(s), ship), dist = Math.hypot(...r);
      if (dist < 2e-4 && s === SUN) return;
      const n = scale(r, 1 / dist), c = clamp(dot(n, go), -1, 1), th = Math.acos(c), D = doppler(th, rapidity);
      const flux = fx[2] ? visible(s.T * D) / visible(s.T) / (D * D) : 1, m = magnitude(s.M, dist) - 2.5 * Math.log10(Math.max(flux, 1e-30));
      if (!main && m > 2.6) return;
      const perp = unit(sub(n, scale(go, c))), q = fx[0] ? aberrate(th, rapidity) : th;
      const v = add(scale(go, Math.cos(q)), scale(perp, Math.sin(q))), z = dot(v, cam.ahead);
      if (z < 0.02) return;
      const x = w / 2 + dot(v, cam.right) / z / tan * h / 2, y = h / 2 - dot(v, cam.up) / z / tan * h / 2;
      if (x < 0 || x > w || y < 0 || y > h) return;
      pen.font = `${main ? 600 : 400} ${main ? 15 : 13}px "Be Vietnam Pro",sans-serif`;
      const tw = pen.measureText(text).width, bx = [x + 13, y - 10, x + 17 + tw, y + 10];
      if (boxes.some((b) => bx[0] < b[2] && bx[2] > b[0] && bx[1] < b[3] && bx[3] > b[1])) return;
      boxes.push(bx);
      if (main) { pen.strokeStyle = s === SUN ? '#ff8a3d' : '#8fdcff'; pen.lineWidth = 1.5; pen.beginPath(); pen.arc(x, y, 9, 0, 7); pen.stroke(); }
      pen.lineWidth = 3; pen.strokeStyle = 'rgba(4,4,10,.75)'; pen.strokeText(text, x + 14, y + 4.5);
      pen.fillStyle = main ? (s === SUN ? '#ffb27a' : '#c9eeff') : 'rgba(214,222,245,.8)'; pen.fillText(text, x + 14, y + 4.5);
    };
    put(starOf(dest), t(`p.${dest}`), true); put(SUN, t('sun'), true);
    if (linesTo) marked.forEach((l) => { if (l.star !== starOf(dest)) put(l.star, l.text(), false); });
  }

  /* ---------- every frame ---------- */
  const v = $('#v'), ruler = $('#ruler'), title = $('#title');
  let last = performance.now();
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; clock += dt;
    let ship: V3 = [0, 0, 0];
    const ease = 1 - Math.exp(-dt * 5);
    if (mode === 'trip') {
      if (playing) { tau += dt * route.shipYears / SECONDS; if (tau >= route.shipYears) { tau = route.shipYears; finish(); } }
      const m = moment(route, tau), k = m.x / route.distance;
      rapidity = m.rapidity; ship = scale(goal, k);
      const T = firstLight(rapidity).T;
      if (playing) {
        if (!m.braking) {
          tell('s.start');
          if (rapidity > 0.75) tell('s.gather');
          if (rapidity > 1.75) tell('s.blue');
          if (rapidity > 3.6) tell('s.black');
          if (T > 900) tell('s.cmb', { T: num(Math.round(T / 100) * 100) });
        } else { tell('s.flip'); if (rapidity < 1.6) tell('s.slow', {}, 6000); }
      }
      slide.value = String(tau / route.shipYears * 1000);
      $('#ship').textContent = span(tau); $('#earth').textContent = span(m.earth); $('#far').textContent = t('ly', { n: sig(m.x) });
    } else {
      if (mode === 'intro') wanted = calm ? 1 : 1.15 - 1.15 * Math.cos(clock * 0.32);
      rapidity += (wanted - rapidity) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(wanted - rapidity) < 1e-4) rapidity = wanted;
      if (mode === 'free') slide.value = String(wanted / FASTEST * 1000);
    }
    slide.style.setProperty('--p', `${+slide.value / 10}%`);

    yaw += (yawTo - yaw) * ease; pitch += (pitchTo - pitch) * ease; zoom += (zoomTo - zoom) * ease;
    const flat = add(scale(go, Math.cos(yaw)), scale(right0, Math.sin(yaw)));
    const ahead = add(scale(flat, Math.cos(pitch)), scale(up0, Math.sin(pitch)));
    const right = unit(cross(flat, up0)), up = cross(right, ahead);
    // lean in as the sky shrinks to a spot, but only while looking where we are going
    const wide = sky.h > sky.w ? 1.5 : 1.25, g = gamma(rapidity), cone = Math.acos(clamp((g - 1) / Math.max(1e-9, g * speed(rapidity)), -1, 1));
    const near = fx[0] ? Math.min(wide, Math.max(0.12, cone * 3.6)) : wide, look = clamp((dot(ahead, go) - 0.6) / 0.35);
    fov = clamp((wide + (near - wide) * look) * zoom, 0.01, 2.3);
    lines += (linesTo - lines) * ease;

    const cam = { right, up, ahead };
    sky.resize();
    sky.draw({ ship, go, rapidity, fx, cam, fov, lines: mode === 'intro' ? 0.22 : lines, exposure: 2.6, spot: firstLight(rapidity) });
    label(ship, cam);

    // the number is squeezed the way the ship is
    const squash = 1 / g;
    v.textContent = percent(shortfall(rapidity)); v.style.fontStretch = `${50 + 80 * squash}%`;
    ruler.textContent = rapidity < 0.02 ? t('ruler.0') : t('ruler', { n: squash > 0.02 ? t('m', { n: sig(100 * squash) }) : t('cm', { n: sig(10000 * squash) }) });
    if (mode === 'intro') title.style.setProperty('--squash', `${50 + 100 * squash}%`);
    requestAnimationFrame(frame);
  }
  aim('betelgeuse'); words();
  requestAnimationFrame(frame);
}
start().catch((e) => { console.error(e); fail(); });
