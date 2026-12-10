/* SafeRoute prototype – service layer: submit, move, assign, reject, clarify, duplicates, admin actions (authorization enforced here)
   Classic script (shared globals); loaded in order from index.html. */
/* ---- service layer (authorization enforced here, not just in the UI) ---- */
function move(id,to){const u=me(),r=find(id);if(!r||!canSee(u,r))return deny('no access to this report');if(!canMove(u,r,to))return deny('your role cannot make this change');
 const from=r.status;r.status=to;log(r,`Status: ${from} → ${to}`);notify(r,`${r.id} is now ${to}.`);save();render()}
function assign(id){const u=me(),r=find(id);if(!isSup(u))return deny('only supervisors can assign');if(r.status!=='Verified')return deny('only verified incidents can be assigned');
 const uid=+$('#au').value,p=$('#ap').value,un=S.units.find(x=>x.id===uid);if(!un||!un.active)return deny('choose an active unit');
 r.unit=uid;r.pri=p;r.status='Assigned';log(r,`Assigned to ${un.name}, priority ${p}`);notify(r,`${r.id} was assigned to a response unit.`);save();render()}
function setPri(id,p){const u=me(),r=find(id);if(!isSup(u))return deny('only supervisors can set priority');r.pri=p;log(r,'Priority set to '+p);save();render()}
function submitReport(){const u=me();if(u.role!=='resident')return deny('only residents submit reports');
 const d={cat:$('#fc').value,desc:$('#fd').value.trim(),loc:$('#fl').value.trim(),occ:$('#ft').value},e=[];
 if(!d.cat)e.push('Choose a category.');if(d.desc.length<10)e.push('Describe the incident (at least 10 characters).');if(!d.loc&&!pin)e.push('Enter a location or drop a pin on the map.');
 if(e.length){$('#err').innerHTML=e.map(esc).join('<br>');return}
 const id='SR-'+new Date().getFullYear()+'-'+String(++S.n).padStart(4,'0');
 if(!d.loc)d.loc='Map pin '+pin.lat.toFixed(4)+', '+pin.lng.toFixed(4);const r={id,uid:u.id,...d,lat:pin?pin.lat:null,lng:pin?pin.lng:null,photos:pend.slice(),status:'Submitted',pri:null,unit:null,created:now(),log:[]};log(r,'Report submitted');S.reports.push(r);notify(r,`${id} received.`);save();
 pin=null;pend=[];view='mine';sel=id;render();toast('Report saved. Your reference number is '+id)}
function reject(id,why){const u=me(),r=find(id);if(!r||!STAFF.includes(u.role))return deny('only staff can reject');if(!REJ.includes(r.status))return deny('this report can no longer be rejected');why=(why||'').trim();if(why.length<5)return deny('give a reason (5+ characters)');
 const from=r.status;r.status='Rejected';r.ask=null;log(r,`Status: ${from} → Rejected. Reason: ${why}`);notify(r,`${r.id} was rejected: ${why}`);save();render()}
function askInfo(id){const u=me(),r=find(id),q=($('#cq')||{value:''}).value.trim();if(!r||!STAFF.includes(u.role))return deny('only staff can request clarification');if(!['Submitted','Under Review'].includes(r.status))return deny('clarification is only possible during review');if(q.length<5)return deny('write your question (5+ characters)');
 r.ask={q,by:u.name,t:now()};log(r,'Clarification requested: '+q);notify(r,`${r.id}: more information requested.`);save();render()}
function answer(id){const u=me(),r=find(id),a=($('#ca')||{value:''}).value.trim();if(!r||u.role!=='resident'||r.uid!==u.id)return deny('not your report');if(!r.ask)return deny('nothing to answer');if(!a)return deny('write your reply');
 log(r,'Resident replied: '+a);r.ask=null;save();render();toast('Reply sent')}
function dups(r){const w=s=>new Set(s.toLowerCase().split(/\W+/).filter(x=>x.length>2)),a=w(r.loc);return S.reports.filter(o=>o.id!==r.id&&o.cat===r.cat&&!['Closed','Rejected'].includes(o.status)&&[...w(o.loc)].some(x=>a.has(x)))}
function adm(){return me().role==='admin'||deny('administrators only')}
function setRole(id,r){if(!adm())return;S.users.find(u=>u.id===id).role=r;save();render()}
function togUnit(id){if(!adm())return;const x=S.units.find(u=>u.id===id);x.active=!x.active;save();render()}
function addUnit(){if(!adm())return;const v=$('#nu').value.trim();if(!v)return;S.units.push({id:Date.now(),name:v,area:'Unspecified',active:true});save();render()}
function addCat(){if(!adm())return;const v=$('#nc').value.trim();if(!v||S.cats.includes(v))return;S.cats.push(v);save();render()}
/* simulated email/SMS provider: failures never block the core workflow (T-07) */
function extNotify(r,msg){const p=S.prov;if(!p||p.ch==='none')return;const u=S.users.find(x=>x.id===r.uid),to=p.ch==='sms'?'SMS · '+u.name:u.email;
 S.outbox.push({to,ch:p.ch,msg,t:now(),st:p.up?'sent':'failed'});if(S.outbox.length>40)S.outbox.shift();if(!p.up)console.warn('provider down: message marked failed, can be retried')}
function retryOutbox(){if(me().role!=='admin')return deny('administrators only');if(!S.prov.up)return deny('provider is still down');let n=0;S.outbox.forEach(o=>{if(o.st==='failed'){o.st='sent';n++}});save();render();toast(n+' message(s) re-sent')}
function setProv(k,v){if(me().role!=='admin')return deny('administrators only');S.prov[k]=k==='up'?v==='up':v;save();render()}
