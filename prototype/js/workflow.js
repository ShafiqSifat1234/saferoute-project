/* SafeRoute prototype – workflow rules: who can see / move reports, role groups
   Classic script (shared globals); loaded in order from index.html. */
function canSee(u,r){return u.role==='resident'?r.uid===u.id:u.role==='unit'?r.unit===u.unit:true}
function canMove(u,r,to){const k=r.status+'>'+to;if(u.role==='unit')return r.unit===u.unit&&(k==='Assigned>In Progress'||k==='In Progress>Resolved');return(RT[u.role]||[]).includes(k)}
const isSup=u=>u.role==='supervisor'||u.role==='admin';
const STAFF=['operator','supervisor','admin'],REJ=['Submitted','Under Review','Verified'];
/* SLA targets (hours) by priority, waiting time, overdue test and queue ordering */
const SLA={Critical:1,High:4,Medium:24,Low:72,Unset:24},OPEN=['Submitted','Under Review','Verified','Assigned','In Progress'],PRK={Critical:4,High:3,Medium:2,Low:1};
const waitMs=r=>OPEN.includes(r.status)?Date.now()-Date.parse(r.created.replace(' ','T')+':00Z'):null;
const overdue=r=>{const w=waitMs(r);return w!=null&&w>SLA[r.pri||'Unset']*36e5};
const fmtW=ms=>{const m=Math.floor(ms/6e4),h=Math.floor(m/60);return h>=24?Math.floor(h/24)+'d '+h%24+'h':h+'h '+m%60+'m'};
function waitCell(r){const w=waitMs(r);if(w==null)return'<td>—</td>';const od=overdue(r);return`<td class="${od?'od':''}">${fmtW(w)}${od?' ⏰ Overdue':''}</td>`}
function rankSort(a,b){if(me().role==='resident')return b.id.localeCompare(a.id);const c=r=>OPEN.includes(r.status)?0:1;return c(a)-c(b)||(PRK[b.pri]||0)-(PRK[a.pri]||0)||a.created.localeCompare(b.created)}
