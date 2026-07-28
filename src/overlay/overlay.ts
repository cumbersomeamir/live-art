import "./overlay.css";
import type { AppState } from "../shared/types";
import { educationalSections } from "../shared/artwork-copy";
import { revealFraction, remainingMs } from "../shared/timer-state-machine";
import { PaintEngine } from "./paint-engine";
declare const __DEV__: boolean;
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const fmt=(ms:number)=>`${String(Math.floor(ms/60000)).padStart(2,"0")}:${String(Math.floor(ms/1000)%60).padStart(2,"0")}`;
async function init(){
  const state=await chrome.runtime.sendMessage({type:"GET_OVERLAY_STATE"}) as AppState, art=state.artwork;
  if(!art)return;
  const card=document.querySelector<HTMLElement>("#card")!, sections=educationalSections(art);
  card.innerHTML=`<p class="eyebrow">BREAK ${state.breakIndex+1} OF 10</p><h1>A work from ${esc(art.department||"The Met")}</h1>${sections.map(s=>`<section><b>${esc(s.label)}</b><h2>${esc(s.value)}</h2><p>${esc(s.copy)}</p></section>`).join("")}<time id="time">${fmt(remainingMs(state))}</time><p class="credit">Courtesy of The Metropolitan Museum of Art</p>${art.objectURL?`<a href="${esc(art.objectURL)}" target="_blank" rel="noreferrer">View at The Met ↗</a>`:""}`;
  const canvas=document.querySelector<HTMLCanvasElement>("#art")!; canvas.setAttribute("aria-label",`${art.title}${art.artist?` by ${art.artist}`:""}`);
  const frac=revealFraction(state.breakIndex), prior=state.breakIndex/10, engine=new PaintEngine(canvas,art.paintSeed,frac,prior,__DEV__?8000:27000,art.fallback);
  await engine.load(art.primaryImageSmall||art.primaryImage); document.querySelector("#loading")?.remove();
  setInterval(async()=>{const latest=await chrome.runtime.sendMessage({type:"GET_APP_STATE"}) as AppState;const time=document.querySelector("#time");if(time)time.textContent=fmt(remainingMs(latest));},1000);
}
void init();
