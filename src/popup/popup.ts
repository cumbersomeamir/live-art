import "./popup.css";
import type { AppState, Command } from "../shared/types";
import { remainingMs } from "../shared/timer-state-machine";
import { BREAK_PHASES } from "../shared/constants";
declare const __DEV__: boolean;
let state: AppState;
const $=<T extends Element>(s:string)=>document.querySelector<T>(s)!;
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const fmt=(ms:number)=>`${String(Math.floor(ms/60000)).padStart(2,"0")}:${String(Math.floor(ms/1000)%60).padStart(2,"0")}`;
async function send(c:Command){state=await chrome.runtime.sendMessage(c) as AppState;render()}
function render(){
  const breaking=BREAK_PHASES.has(state.phase), paused=state.phase==="FOCUS_PAUSED";
  $("#phase").textContent=breaking?"REST BREAK — PAINTING":state.phase==="IDLE"?"READY WHEN YOU ARE":"FOCUS SESSION";
  $("#status").textContent=breaking?"Break — today’s painting is emerging":paused?"Focus paused — return when ready":"Focus — stay with your intention";
  $("#timer").textContent=fmt(state.phase==="IDLE"?state.settings.focusMinutes*60000:remainingMs(state));
  $("#break-count").textContent=`Break ${state.breakIndex+1} of 10`;
  $("#controls").innerHTML=breaking?`<button class="primary" data-command="SKIP_BREAK">Skip break</button>`:state.phase==="IDLE"?`<button class="primary" data-command="START_FOCUS">Start focus</button>`:paused?`<button class="primary" data-command="RESUME_TIMER">Resume</button><button class="quiet" data-command="RESET_TIMER">Reset</button>`:`<button class="primary" data-command="PAUSE_TIMER">Pause</button><button class="quiet" data-command="RESET_TIMER">Reset</button>`;
  $("#task-list").innerHTML=state.tasks.map(t=>`<li><label><input type="checkbox" data-toggle="${t.id}" ${t.done?"checked":""}><span class="${t.done?"done":""}">${esc(t.text)}</span></label><button data-delete="${t.id}" aria-label="Delete ${esc(t.text)}">×</button></li>`).join("");
  const a=state.artwork; $("#painting").innerHTML=a?`<div class="section-head"><h2>Today’s painting</h2><span>THE MET</span></div><h3>${esc(a.title)}</h3>${a.artist?`<p>${esc(a.artist)}</p>`:""}<dl>${a.date?`<div><dt>Date</dt><dd>${esc(a.date)}</dd></div>`:""}${a.medium?`<div><dt>Medium</dt><dd>${esc(a.medium)}</dd></div>`:""}${a.department?`<div><dt>Collection</dt><dd>${esc(a.department)}</dd></div>`:""}<div><dt>Reveal</dt><dd>${state.breakIndex*10}% discovered</dd></div></dl>${a.objectURL?`<a href="${esc(a.objectURL)}" target="_blank">View at The Met ↗</a>`:""}`:`<h2>Today’s painting</h2><p>Preparing a work from The Met…</p>`;
  $("#focus-min").setAttribute("value",String(state.settings.focusMinutes)); $("#break-min").setAttribute("value",String(state.settings.breakMinutes));
  document.body.classList.toggle("on-break",breaking);
}
document.addEventListener("click",e=>{const el=(e.target as HTMLElement).closest<HTMLElement>("[data-command],[data-delete]");if(!el)return;if(el.dataset.delete)void send({type:"DELETE_TASK",id:el.dataset.delete});else if(el.dataset.command){if(el.dataset.command==="RESET_TIMER"&&!confirm("Reset the timer? Your artwork progress will be kept."))return;void send({type:el.dataset.command} as Command)}});
document.addEventListener("change",e=>{const id=(e.target as HTMLInputElement).dataset.toggle;if(id)void send({type:"TOGGLE_TASK",id})});
$("#task-form").addEventListener("submit",e=>{e.preventDefault();const input=$("#task-input") as HTMLInputElement;if(input.value.trim()){void send({type:"ADD_TASK",text:input.value});input.value=""}});
$("#settings-toggle").addEventListener("click",()=>{const s=$("#settings") as HTMLElement;s.hidden=!s.hidden});
$("#save-settings").addEventListener("click",()=>void send({type:"UPDATE_SETTINGS",focusMinutes:Number(($("#focus-min") as HTMLInputElement).value),breakMinutes:Number(($("#break-min") as HTMLInputElement).value)}));
if(__DEV__)($("#dev") as HTMLElement).hidden=false;
chrome.runtime.sendMessage({type:"GET_APP_STATE"}).then((s:AppState)=>{state=s;render();setInterval(render,1000)});
