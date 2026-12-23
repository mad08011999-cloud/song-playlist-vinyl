// Vinyl Player view — shown inside a song's detail dialog (Details ⇄ Vinyl player).

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const REDUCED=matchMedia("(prefers-reduced-motion: reduce)");

export const modeTabsHTML=mode=>`<div class="dmodes" role="tablist" aria-label="Song view">
  <button role="tab" data-dm="details" class="${mode==="details"?"on":""}" aria-selected="${mode==="details"}">Details</button>
  <button role="tab" data-dm="vinyl" class="${mode==="vinyl"?"on":""}" aria-selected="${mode==="vinyl"}">◉ Vinyl player</button></div>`;

const spId=s=>(s.sp||s.link||"").match(/spotify\.com\/track\/([A-Za-z0-9]{22})/)?.[1]||"";
const ytId=s=>((s.ytd||/youtu/.test(s.link||""))?(s.yt||s.link||"").match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1]:"")||"";
const amEmbed=s=>{const u=s.am||(/music\.apple\.com/.test(s.link||"")?s.link:"");const m=u.match(/music\.apple\.com\/([a-z]{2})\/album\/([^?#]*)\?[^#]*\bi=(\d+)/i);
  return m?`https://embed.music.apple.com/${m[1]}/album/${m[2]}?i=${m[3]}&theme=dark`:""};
export function sources(s){const L=[];const sp=spId(s),yt=ytId(s),am=amEmbed(s);
  if(sp)L.push({k:"sp",name:"Spotify",id:sp});if(yt)L.push({k:"yt",name:"YouTube",id:yt});if(am)L.push({k:"am",name:"Apple Music",id:am});return L}

const initials=s=>s.t.replace(/[^\p{L}\p{N} ]/gu," ").trim().split(/\s+/).slice(0,2).map(w=>[...w][0]||"").join("").toUpperCase()||"♪";
function labelHTML(s,ctx){const c=ctx.labelColor(s);
  // store3d.js sleeveTex(): atlas/art-<k>.jpg is a 16x16 grid of 128px covers, tile index ax[1]
  const ax=Array.isArray(s.ax)&&s.ax.length===2?s.ax:null;
  const atlas=ax?`<span class="vp-atlas" data-atlas style="background-image:url(atlas/art-${+ax[0]}.jpg);background-position:${(ax[1]%16)/15*100}% ${Math.floor(ax[1]/16)/15*100}%"></span>`:"";
  return `<div class="vp-label" style="--lab:${c}"><div class="vp-labtxt"><b>${esc(initials(s))}</b><span>${esc(s.t)}</span><i>${esc(s.a)}</i></div>
   ${atlas}${s.art?`<img alt="" src="art/${esc(s.id)}.jpg" data-lbl>`:""}<span class="vp-hole"></span></div>`}

export function playerHTML(s,ctx){const labelColor=ctx.labelColor,family=ctx.family;const src=sources(s),list=ctx.list||[],i=list.indexOf(s.id),L=ctx.links(s);
  const meta=[s.al&&`<span>${esc(s.al)}</span>`,s.y&&`<span>${esc(s.y)}</span>`,s.l&&`<span>${esc(s.l)}</span>`,s.g&&s.g!=="Unknown"&&`<span>${esc(s.g)}</span>`].filter(Boolean).join("<i>·</i>");
  return `<div class="vp" id="vp">
   <div class="vp-top"><div class="vp-nav">
     <button class="btn vpbtn" data-vpnav="-1" aria-label="Previous record" ${i<=0?"disabled":""}>◀</button>
     <span class="vp-pos">${i>=0?`${i+1} / ${list.length}`:""}</span>
     <button class="btn vpbtn" data-vpnav="1" aria-label="Next record" ${i<0||i>=list.length-1?"disabled":""}>▶</button></div>
     <span class="vp-fam" style="--lab:${labelColor(s)}">${esc(family(s)[0])}</span></div>
   <div class="vp-main">
    <div class="vp-stage"><div class="deck" id="vpDeck">
      <div class="deck-sheen"></div>
      <div class="platter"><div class="disc" id="vpDisc">${labelHTML(s,ctx)}<span class="disc-shine"></span></div></div>
      <div class="arm-base"></div>
      <div class="tonearm" id="vpArm"><div class="arm-cw"></div><div class="arm-pivot"></div><div class="arm-tube"></div><div class="arm-head"></div></div>
      <div class="deck-plate"><b>33⅓</b><span>RPM</span></div>
      <div class="deck-led" id="vpLed"></div>
    </div>
    <div class="vp-ctrl"><button class="btn vpbtn spin" id="vpSpin" aria-pressed="false">▶ Spin record</button><span class="vp-state" id="vpState">Stopped</span></div></div>
    <div class="vp-side">
      <h2>${esc(s.t)}</h2><div class="by">${esc(s.a)}</div>
      ${meta?`<div class="vp-meta">${meta}</div>`:""}
      ${src.length>1?`<div class="vp-src" role="tablist" aria-label="Playback source">${src.map(x=>`<button role="tab" data-src="${x.k}" class="src-${x.k}">${x.name}</button>`).join("")}</div>`:src.length?`<div class="vp-srclabel">Playing from ${src[0].name}</div>`:""}
      <div class="vp-embed" id="vpEmbed"></div>
      ${src.length?"":`<p class="vp-note">No direct player is linked for this song yet — search for it:</p>`}
      <div class="vp-links"><a class="sp" target="_blank" rel="noopener" href="${esc(L.sp)}">Spotify${L.spd?"":" (search)"} ↗</a><a class="am" target="_blank" rel="noopener" href="${esc(L.am)}">Apple Music${s.am?"":" (search)"} ↗</a><a class="yt" target="_blank" rel="noopener" href="${esc(L.yt)}">YouTube${L.ytd?"":" (search)"} ↗</a></div>
      <p class="vp-hint" id="vpHint"></p>
    </div></div></div>`}

// ---------- external player APIs (lazy) ----------
let spApiP=null,ytApiP=null;
function loadScript(src){return new Promise((res,rej)=>{const el=document.createElement("script");el.src=src;el.async=true;el.onload=res;el.onerror=()=>rej(new Error("load failed "+src));document.head.appendChild(el)})}
function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))])}
function spotifyAPI(){if(window.__spIframeAPI)return Promise.resolve(window.__spIframeAPI);if(!spApiP){spApiP=withTimeout(new Promise(res=>{const prev=window.onSpotifyIframeApiReady;
  window.onSpotifyIframeApiReady=A=>{window.__spIframeAPI=A;try{prev?.(A)}catch(e){}res(A)};loadScript("https://open.spotify.com/embed/iframe-api/v1").catch(()=>{})}),9000).catch(e=>{spApiP=null;throw e})}return spApiP}
function youtubeAPI(){if(window.YT?.Player)return Promise.resolve(window.YT);if(!ytApiP){ytApiP=withTimeout(new Promise(res=>{const prev=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{try{prev?.()}catch(e){}res(window.YT)};loadScript("https://www.youtube.com/iframe_api").catch(()=>{})}),9000).catch(e=>{ytApiP=null;throw e})}return ytApiP}

// ---------- live instance ----------
let cur=null; // {tok, src, ctrl, spin, known, manual, root}
let tok=0, lastSrc=null;
export function stopPlayer(){tok++;if(!cur)return;const c=cur;cur=null;clearTimeout(c.wt);
  try{if(c.ctrl){if(c.src==="sp"){c.ctrl.pause?.();c.ctrl.destroy?.()}else if(c.src==="yt"){c.ctrl.stopVideo?.();c.ctrl.destroy?.()}}}catch(e){}
  c.root?.querySelectorAll("iframe,audio,video").forEach(f=>{try{f.src="about:blank"}catch(e){}});c.root?.remove()}
export const playerActive=()=>!!cur;

function setSpin(on,why){if(!cur)return;cur.spin=on;const d=cur.root;
  d.classList.toggle("spinning",on);
  const b=d.querySelector("#vpSpin");if(b){b.textContent=on?"❚❚ Stop record":"▶ Spin record";b.setAttribute("aria-pressed",String(on))}
  const st=d.querySelector("#vpState");if(st)st.textContent=on?(why==="player"?"Playing":"Spinning"):(why==="player"?"Paused":"Stopped")}
function fromPlayer(playing){if(!cur)return;
  if(cur.want===true&&!playing)return;          // still waiting for the requested playback to start
  if(cur.want===false&&playing)return;         // pause requested; wait for the player to confirm
  if(playing){clearTimeout(cur.wt);cur.want=null}
  else if(cur.want===false){clearTimeout(cur.wt);cur.want=null}
  if(cur.known===playing&&cur.spin===playing)return;cur.known=playing;cur.manual=false;setSpin(playing,"player")}
function controllable(){return !!cur&&(cur.src==="sp"||cur.src==="yt")&&!cur.plain}
function hintDefault(){if(!cur)return;const h=cur.root.querySelector("#vpHint");if(!h)return;
  h.textContent=cur.src==="am"?"Apple Music can't be started from this page, so press Play in the Apple Music player. “Spin record” turns the turntable."
   :cur.plain?"This player couldn't be connected for automatic control, so press Play in the player. “Spin record” turns the turntable."
   :"“Spin record” starts the song and “Stop record” pauses it. The record also follows play/pause in the player."}
function cmd(play){const c=cur;if(!c||!c.ctrl)return;try{if(c.src==="sp"){play?c.ctrl.play():c.ctrl.pause()}else if(c.src==="yt"){play?c.ctrl.playVideo():c.ctrl.pauseVideo()}}catch(e){console.warn("player command failed",e)}}
function requestPlay(){const c=cur;c.want=true;clearTimeout(c.wt);
  setSpin(true);c.root.querySelector("#vpState").textContent="Starting…";
  if(c.ready&&c.ctrl)cmd(true);else c.queued=true;   // controller still loading: start as soon as it is ready
  c.wt=setTimeout(()=>{if(cur!==c||c.want!==true)return;c.want=null;c.queued=false;
    if(c.known===true)return;
    // playback never started (browser blocked it, sign-in needed, or the track can't play here)
    setSpin(false);const h=c.root.querySelector("#vpHint");if(h)h.textContent="The song didn't start from here. Press Play in the player below, or use “Spin record” to turn the record without sound.";
    c.blocked=true},7000)}
function requestPause(){const c=cur;clearTimeout(c.wt);c.queued=false;c.want=false;
  if(c.ready&&c.ctrl)cmd(false);
  setSpin(false,"player");c.root.querySelector("#vpState").textContent=c.known===true?"Pausing…":"Stopped";
  c.wt=setTimeout(()=>{if(cur===c&&c.want===false){c.want=null;if(!c.spin)c.root.querySelector("#vpState").textContent="Stopped"}},2500)}
function onReady(){if(!cur)return;cur.ready=true;if(cur.queued){cur.queued=false;if(cur.want===true)cmd(true);else if(cur.want===false)cmd(false)}}
function toggleSpin(){const c=cur;if(!c)return;
  if(c.blocked){ // previous auto-start failed: fall back to visual-only control
    c.manual=true;setSpin(!c.spin);return}
  if(!controllable()){c.manual=true;setSpin(!c.spin);return}
  const playing=c.spin||c.want===true;
  if(playing)requestPause();else{hintDefault();requestPlay()}}

function plainSpotify(host,id){host.innerHTML=`<iframe title="Spotify player" src="https://open.spotify.com/embed/track/${id}?utm_source=generator&theme=0" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`}
function plainYouTube(host,id){host.innerHTML=`<iframe title="YouTube player" src="https://www.youtube.com/embed/${id}?rel=0&playsinline=1" width="100%" height="100%" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}

async function mountSource(s,k){if(!cur)return;const my=tok,host=cur.root.querySelector("#vpEmbed"),hint=cur.root.querySelector("#vpHint");
  // tear down previous controller/iframe but keep the view
  try{if(cur.ctrl){if(cur.src==="sp"){cur.ctrl.pause?.();cur.ctrl.destroy?.()}else{cur.ctrl.stopVideo?.();cur.ctrl.destroy?.()}}}catch(e){}
  cur.ctrl=null;cur.src=k;cur.known=null;lastSrc=k;host.innerHTML="";host.className="vp-embed src-"+k;
  cur.root.querySelectorAll("button[data-src]").forEach(b=>{const on=b.dataset.src===k;b.classList.toggle("on",on);b.setAttribute("aria-selected",String(on))});
  const src=sources(s).find(x=>x.k===k);if(!src){hint.textContent="";return}
  cur.plain=false;cur.ready=false;cur.queued=false;cur.want=null;cur.blocked=false;clearTimeout(cur.wt);hintDefault();
  if(k==="am"){host.innerHTML=`<iframe title="Apple Music player" src="${src.id}" width="100%" height="175" frameborder="0" allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"></iframe>`;return}
  if(k==="sp"){const holder=document.createElement("div");host.appendChild(holder);
    try{const A=await spotifyAPI();if(my!==tok||!cur||!holder.isConnected)return;
      A.createController(holder,{uri:"spotify:track:"+src.id,width:"100%",height:152,theme:"dark"},E=>{if(my!==tok||!cur){try{E.destroy()}catch(e){}return}cur.ctrl=E;
        E.addListener("playback_update",e=>{if(my===tok)fromPlayer(!e.data.isPaused)});
        E.addListener("playback_started",()=>{if(my===tok)fromPlayer(true)});
        E.addListener("ready",()=>{if(my===tok)onReady()});setTimeout(()=>{if(my===tok&&cur&&cur.ctrl===E)onReady()},600)})}
    catch(e){if(my!==tok||!cur)return;cur.plain=true;plainSpotify(host,src.id);hintDefault()}
    return}
  if(k==="yt"){const holder=document.createElement("div");host.appendChild(holder);
    try{const YT=await youtubeAPI();if(my!==tok||!cur||!holder.isConnected)return;
      cur.ctrl=new YT.Player(holder,{videoId:src.id,width:"100%",height:"100%",playerVars:{rel:0,playsinline:1},
        events:{onReady:()=>{if(my===tok)onReady()},onStateChange:e=>{if(my!==tok)return;const S=YT.PlayerState;if(e.data===S.PLAYING)fromPlayer(true);else if(e.data===S.PAUSED||e.data===S.ENDED||e.data===S.CUED)fromPlayer(false)}}})}
    catch(e){if(my!==tok||!cur)return;cur.plain=true;plainYouTube(host,src.id);hintDefault()}}}

export function mountPlayer(body,s,ctx){stopPlayer();const root=body.querySelector("#vp");if(!root)return;const my=++tok;
  cur={tok:my,src:null,ctrl:null,spin:false,known:null,manual:false,root,ready:false,queued:false,want:null,plain:false,blocked:false};
  root.classList.toggle("reduced",REDUCED.matches);
  // label art fallback (missing local file) — plain listener, safe for any title
  const img=root.querySelector("img[data-lbl]");if(img){const fail=()=>img.remove();img.addEventListener("error",fail);if(img.complete&&img.naturalWidth===0)fail()}
  const atl=root.querySelector("[data-atlas]");if(atl){const probe=new Image();probe.onerror=()=>atl.remove();probe.src=atl.style.backgroundImage.slice(5,-2).replace(/^["']|["']$/g,"")}
  root.querySelector("#vpSpin").onclick=()=>{if(!cur)return;toggleSpin()};
  root.querySelectorAll("[data-vpnav]").forEach(b=>b.onclick=()=>{const L=ctx.list,i=L.indexOf(s.id),n=L[i+ +b.dataset.vpnav];if(n)ctx.open(n)});
  root.querySelectorAll("button[data-src]").forEach(b=>b.onclick=()=>{if(cur&&cur.src!==b.dataset.src){setSpin(false);mountSource(s,b.dataset.src)}});
  const src=sources(s);const k=src.find(x=>x.k===lastSrc)?.k||src[0]?.k;if(k)mountSource(s,k);
  // keyboard ←/→ step through records while in the player (not while typing)
  root.tabIndex=-1}
export function handleKey(e,s,ctx){if(!cur||e.target.closest?.("input,textarea,select"))return;const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;
  const i=ctx.list.indexOf(s.id),n=ctx.list[i+d];if(i>=0&&n){e.preventDefault();ctx.open(n)}}
