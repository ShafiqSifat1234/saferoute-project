const fs=require('fs'),vm=require('vm');
const els={};const el=()=>({hidden:false,value:'',textContent:'',innerHTML:'',querySelector:()=>({})});
const doc={querySelector:s=>els[s]||(els[s]=el())};
const ctx={document:doc,localStorage:{getItem:()=>null,setItem(){}},crypto:globalThis.crypto,TextEncoder,console,setTimeout,clearTimeout};
vm.createContext(ctx);
const code=['data','workflow','services','map','i18n','views','auth','app'].map(n=>fs.readFileSync(__dirname+'/../js/'+n+'.js','utf8')).join('\n');
vm.runInContext(code+`
;globalThis.T={rows,overdue,retryOutbox,setProv,koT,chartsHTML,applyTheme,get pin(){return pin},set pin(v){pin=v},get pend(){return pend},set pend(v){pend=v},get S(){return S},set me(v){S.me=v},render,move,assign,reject,askInfo,answer,dups,canMove,find,sha,boot,submitReport,setRole,get view(){return view},set view(v){view=v}}`,ctx);
(async()=>{
 const T=ctx.T;await T.boot();const S=T.S,out=[];const ok=(n,c)=>out.push((c?'PASS ':'FAIL ')+n);
 const as=(email)=>{T.me=S.users.find(u=>u.email===email).id;T.view=null;T.render()};
 // renders for every role
 for(const e of ['resident@demo.test','operator@demo.test','supervisor@demo.test','unit@demo.test','unit2@demo.test','unit3@demo.test','admin@demo.test']){as(e);}
 ok('all roles render',true);
 ok('password hash works',S.users[0].h===await T.sha('Demo#1234'));
 as('resident@demo.test');T.move('SR-2026-0001','Under Review');ok('T-03 resident cannot change status',T.find('SR-2026-0001').status==='Submitted');
 as('operator@demo.test');T.move('SR-2026-0001','Under Review');ok('T-04 operator allowed update + audit',T.find('SR-2026-0001').status==='Under Review'&&T.find('SR-2026-0001').log.length===2);
 T.move('SR-2026-0001','Closed');ok('operator cannot skip to Closed',T.find('SR-2026-0001').status==='Under Review');
 ok('duplicate detection finds 0006 for 0001',T.dups(T.find('SR-2026-0001')).some(r=>r.id==='SR-2026-0006'));
 T.reject('SR-2026-0006','Duplicate of SR-2026-0001');ok('reject duplicate',T.find('SR-2026-0006').status==='Rejected');
 T.reject('SR-2026-0007','no');ok('reject needs 5+ char reason',T.find('SR-2026-0007').status==='Submitted');
 els['#cq']={value:'Which side of the gate?'};T.askInfo('SR-2026-0001');ok('clarification requested',!!T.find('SR-2026-0001').ask);
 as('resident@demo.test');els['#ca']={value:'East side'};T.answer('SR-2026-0001');ok('resident answers clarification',!T.find('SR-2026-0001').ask);
 as('operator@demo.test');T.assign('SR-2026-0002');ok('operator cannot assign',T.find('SR-2026-0002').status==='Verified');
 as('supervisor@demo.test');els['#au']={value:'2'};els['#ap']={value:'High'};T.assign('SR-2026-0002');ok('T-05 supervisor assigns verified',T.find('SR-2026-0002').status==='Assigned'&&T.find('SR-2026-0002').unit===2);
 as('unit@demo.test');T.move('SR-2026-0002','In Progress');ok('unit cannot touch other unit incident',T.find('SR-2026-0002').status==='Assigned');
 T.move('SR-2026-0003','In Progress');ok('unit moves own incident',T.find('SR-2026-0003').status==='In Progress');
 as('resident@demo.test');for(const [k,v] of [['#fc','Fire'],['#fd','Smoke in lab corridor'],['#fl','Science block'],['#ft','']])els[k]={value:v};els['#err']=el();T.submitReport();
 ok('T-01 submit creates unique ref',S.reports.length===8&&S.reports[7].id==='SR-2026-0008');
 els['#fd']={value:'x'};T.submitReport();ok('T-02 invalid submit creates nothing',S.reports.length===8);
 as('operator@demo.test');T.setRole(1,'admin');ok('non-admin cannot change roles',S.users[0].role==='resident');
 
 // ---- v2 features
 as('operator@demo.test');
 {const R=T.rows(),op=['Submitted','Under Review','Verified','Assigned','In Progress'],pk={Critical:4,High:3,Medium:2,Low:1};let good=true;for(let i=1;i<R.length;i++){const x=R[i-1],y=R[i],ox=op.includes(x.status),oy=op.includes(y.status);if(!ox&&oy)good=false;if(ox&&oy&&(pk[x.pri]||0)<(pk[y.pri]||0))good=false;if(ox&&oy&&(pk[x.pri]||0)===(pk[y.pri]||0)&&x.created>y.created)good=false}ok('SLA sort: open first, higher priority first, then oldest first',good&&op.includes(R[0].status))}
 ok('overdue flag (30h, no priority, 24h target)',T.overdue(T.find('SR-2026-0001'))&&!T.overdue(T.find('SR-2026-0006')));
 ok('overdue flag uses priority target (High 4h)',T.overdue(T.find('SR-2026-0005'))&&!T.overdue(T.find('SR-2026-0003')));
 as('admin@demo.test');T.setProv('up','down');ok('provider set down',S.prov.up===false);
 as('operator@demo.test');T.move('SR-2026-0007','Under Review');
 ok('T-07 provider down: workflow still works, message marked failed',T.find('SR-2026-0007').status==='Under Review'&&S.outbox.some(o=>o.st==='failed'));
 as('resident@demo.test');T.setProv('up','up');ok('resident cannot change provider',S.prov.up===false);
 as('admin@demo.test');T.setProv('up','up');T.retryOutbox();ok('retry re-sends failed messages',!S.outbox.some(o=>o.st==='failed'));
 T.setProv('ch','sms');as('operator@demo.test');T.move('SR-2026-0007','Verified');ok('SMS channel recorded',S.outbox[S.outbox.length-1].ch==='sms');
 as('resident@demo.test');T.pin={lat:35.18,lng:129.07};T.pend=['data:image/jpeg;base64,AAAA'];for(const [k,v] of [['#fc','Hazard'],['#fd','Pipe leaking onto the road'],['#fl','']])els[k]={value:v};els['#err']=el();T.submitReport();
 const nr=S.reports[S.reports.length-1];ok('map pin works without typed location',nr.lat===35.18&&nr.loc.startsWith('Map pin'));ok('photo evidence stored with report',nr.photos.length===1);ok('pin/photos reset after submit',T.pin===null&&T.pend.length===0);
 S.lang='ko';ok('Korean: phrases and statuses translate',T.koT('Report incident')==='사고 신고'&&T.koT('Status: Submitted → Under Review')==='상태: 접수됨 → 검토 중');
 ok('Korean: short words are not corrupted',T.koT('Duplicate')==='Duplicate'&&T.koT('up')==='정상');S.lang='en';
 as('supervisor@demo.test');T.view='dash';T.render();ok('dashboard charts render',T.chartsHTML().includes('Open workload per response unit')&&T.chartsHTML().includes('<svg'));
 S.theme='dark';T.applyTheme();ok('theme toggle runs headlessly',true);
 console.log(out.join('\n'));
})();
