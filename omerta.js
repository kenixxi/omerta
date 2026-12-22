import { story, $, still } from '/assets/js/kit.js';
const talk = $('#hold'), pct = $('#om-pct'), fill = $('#om-fill'), say = $('#om-say'), head = $('#head');
let holding = false, vol = 1, since = 0, phase = 'music', stop = 0, shown = -1;
const words = { music: 'Nobody is talking. Music plays at your volume.', duck: 'Someone is talking on Discord.', wait: 'Quiet again. Waiting 650 ms in case it was a pause.', back: 'Bringing the music back.' };
const set = p => { if (p !== phase) { phase = p; say.textContent = words[p]; } };
const hold = v => { if (v === holding) return; holding = v; talk.classList.toggle('on', v); since = performance.now(); set(v ? 'duck' : 'wait'); };
talk.addEventListener('pointerdown', e => { if (e.button) return; talk.setPointerCapture(e.pointerId); hold(true); });
['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => talk.addEventListener(n, () => hold(false)));
for (const [n, v] of [['keydown', true], ['keyup', false]]) talk.addEventListener(n, e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(v); } });
talk.addEventListener('contextmenu', e => e.preventDefault());
/* where each step sits on the timeline drawing */
const xs = [0, 108, 300, 612, 990];
story({ repo: 'omerta', version: '.ver', shots: [[1, 1.72, 1, -.12, .08], [1, 1.15, .7, .2, .03], [1, 1.45, .68, -.18, .05], [1, 1.7, 1, .24, .16], [1, 1.6, .86, -.24, .1]],
  onStop(n) { stop = n; if (n) hold(false); },
  onFrame(now, dt, w, shelf) {
    /* scrolled into the story: each stop holds one moment. At the top: the button and the app's real timings */
    const down = stop === 2 || stop === 3 || (!stop && (holding || phase === 'wait')) || (!stop && phase === 'duck');
    if (stop) { if (phase !== 'music') set('music'); } else if (!holding) { if (phase === 'wait' && now - since > 650) set('back'); else if (phase === 'back' && vol >= 1) set('music'); }
    vol = down ? Math.max(.12, vol - dt / .008 * .88) : Math.min(1, vol + dt / .45 * .88);
    if (shelf) { shelf.state.vol = vol; shelf.state.voiceGoal = holding || stop === 1 || stop === 2 ? 1 : 0; }
    const p = Math.round(vol * 100); if (p !== shown) { shown = p; pct.textContent = p + '%'; fill.style.transform = `scaleX(${vol})`; if (shelf) shelf.dirty = true; }
    const i = Math.min(3, Math.floor(w)), x = xs[i] + (xs[i + 1] - xs[i]) * (w - i); head?.setAttribute('transform', `translate(${w >= 4 ? 990 : x} 0)`);
  } });
