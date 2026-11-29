// Drives the Steady APK's WebView through Chrome DevTools (adb-forwarded to :9222) with real touch input.
import { writeFileSync } from 'node:fs';
const out = [], fail = [];
const log = (ok, msg) => { const l = (ok ? 'PASS ' : 'FAIL ') + msg; console.log(l); out.push(l); if (!ok) fail.push(msg); };
setTimeout(() => { console.log('FAIL global timeout'); process.exit(2); }, 240000);
let targets = []; for (let k = 0; k < 20; k++) { try { targets = await (await fetch('http://127.0.0.1:9222/json', { signal: AbortSignal.timeout(5000) })).json(); if (targets.some(t => t.url && t.url.includes('appassets'))) break; } catch (e) { console.log('devtools not ready', e.message); } await new Promise(r => setTimeout(r, 3000)); }
const page = targets.find(t => t.type === 'page' && t.url.includes('appassets'));
if (!page) { console.log('No Steady page target', JSON.stringify(targets)); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl); let id = 0; const pend = new Map(), errs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map(a => a.value ?? a.description).join(' ')); };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => { if (pend.has(i)) { pend.delete(i); console.log('timeout ' + method); r({}); } }, 15000); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Runtime.enable');
async function tap(sel) {
  const r = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({block:'center'}); const b=e.getBoundingClientRect(); return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
  if (!r) { log(false, 'element missing ' + sel); return; }
  await sleep(150);
  const r2 = await ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
  const tp = [{ x: r2.x, y: r2.y }];
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp }); await sleep(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(300);
}
const fps = async (ms = 3000) => ev(`new Promise(res=>{let n=0,worst=0,last=performance.now();const s=last;function f(t){n++;worst=Math.max(worst,t-last);last=t;if(t-s<${ms})requestAnimationFrame(f);else res({fps:Math.round(n*1000/(t-s)),worstFrameMs:Math.round(worst)});}requestAnimationFrame(f);})`);

await sleep(1500);
const info = await ev(`({w:innerWidth,h:innerHeight,dpr:devicePixelRatio,cls:document.documentElement.className,ua:navigator.userAgent,sw:navigator.serviceWorker&&navigator.serviceWorker.controller?'controlled':'none',tabs:document.querySelectorAll('.tabs button').length})`);
console.log('INFO', JSON.stringify(info)); out.push('INFO ' + JSON.stringify(info));
log(info.cls.includes('inapp') && info.cls.includes('lite'), 'APK runs in lite in-app mode');
log(info.tabs === 8, '8 tabs present');
const lay = await ev(`(()=>{const t=document.querySelector('.tabs').getBoundingClientRect(),h=document.querySelector('.top').getBoundingClientRect(),bs=[...document.querySelectorAll('.tabs button')].map(b=>b.getBoundingClientRect());return {tabsBottom:Math.round(t.bottom),tabsTop:Math.round(t.top),vh:innerHeight,headerTop:Math.round(h.top),scrollW:document.documentElement.scrollWidth,vw:innerWidth,minTabW:Math.round(Math.min(...bs.map(b=>b.width))),labelsFit:[...document.querySelectorAll('.tabs button')].every(b=>b.scrollWidth<=b.clientWidth+1)};})()`);
console.log('LAYOUT', JSON.stringify(lay)); out.push('LAYOUT ' + JSON.stringify(lay));
log(lay.tabsBottom <= lay.vh + 1 && lay.headerTop >= 0, 'header and tab bar fully on screen');
log(lay.scrollW <= lay.vw + 1, 'no sideways overflow');
log(lay.labelsFit, 'tab labels fit (min tab ' + lay.minTabW + 'px)');
const f1 = await fps(); console.log('FPS today', JSON.stringify(f1)); out.push('FPS today ' + JSON.stringify(f1));
log(f1.fps >= 30, 'Today tab smooth enough (' + f1.fps + ' fps)');

for (const t of ['plan', 'load', 'focus', 'school', 'coach', 'about', 'music']) { await tap(`[data-tab=${t}]`); if (t === 'plan' || t === 'focus') { await send('Page.enable'); const r = await send('Page.captureScreenshot', { format: 'png' }); if (r.result?.data) writeFileSync('ci-out/tab-' + t + '.png', Buffer.from(r.result.data, 'base64')); } const cur = await ev(`document.querySelector('[aria-current=page]')?.dataset.tab`); log(cur === t, 'tab ' + t + ' opens by tap'); }
await send('Page.enable'); const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); if (r.result?.data) writeFileSync('ci-out/tab-' + n + '.png', Buffer.from(r.result.data, 'base64')); };
 await shot('music'); await tap('.trk'); await sleep(3500);
let d = await ev('SteadyAudio.debug()'); for (let k = 0; k < 6; k++) { await sleep(200); const e = await ev('SteadyAudio.debug()'); if (e.peak > d.peak) d = e; }
console.log('AUDIO', JSON.stringify(d)); out.push('AUDIO ' + JSON.stringify(d));
log(d.ctx === 'running', 'AudioContext running after tap');
log(d.notes > 3 && d.peak > 0.01, 'music produces sound (notes ' + d.notes + ', peak ' + (+d.peak).toFixed(3) + ')');
const f2 = await fps(); console.log('FPS music', JSON.stringify(f2)); out.push('FPS music ' + JSON.stringify(f2));
log(f2.fps >= 30, 'smooth while music plays (' + f2.fps + ' fps)');
await tap('[data-tab=today]'); await tap('#musicBtn'); await sleep(800);
log((await ev('SteadyAudio.state().playing')) === false, 'header button pauses music');
await tap('#musicBtn'); await sleep(1500);
log((await ev('SteadyAudio.state().playing')) === true, 'header button plays again');
log(errs.length === 0, 'no JS errors ' + errs.slice(0, 5).join(' | '));
writeFileSync('ci-out/results.txt', out.join('\n') + '\n');
ws.close(); process.exit(fail.length ? 1 : 0);
