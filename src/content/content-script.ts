import type { AppState, ContentMessage } from "../shared/types";
import { BREAK_PHASES } from "../shared/constants";
const ID = "live-art-break-overlay";
function show() {
  if (document.getElementById(ID)) return;
  const iframe = document.createElement("iframe");
  iframe.id = ID; iframe.src = chrome.runtime.getURL("src/overlay/index.html");
  iframe.title = "Live Art break"; iframe.setAttribute("aria-label", "Live Art break experience");
  Object.assign(iframe.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", border: "0", zIndex: "2147483647", background: "#f8f6f1", colorScheme: "light" });
  (document.documentElement || document.body).appendChild(iframe);
  document.documentElement.style.setProperty("overflow", "hidden", "important");
}
function hide() { document.getElementById(ID)?.remove(); document.documentElement.style.removeProperty("overflow"); }
chrome.runtime.onMessage.addListener((m: ContentMessage) => { if (m.type === "SHOW_BREAK_OVERLAY") show(); if (m.type === "HIDE_BREAK_OVERLAY") hide(); });
chrome.runtime.sendMessage({ type: "GET_APP_STATE" }).then((s: AppState) => { if (s && BREAK_PHASES.has(s.phase)) show(); }).catch(() => {});
