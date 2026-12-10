/* SafeRoute prototype – data & state: constants, seed demo data, storage, small helpers
   Classic script (shared globals); loaded in order from index.html. */
const K='saferoute-proto-v5',ST=['Submitted','Under Review','Verified','Assigned','In Progress','Resolved','Closed','Rejected'],PR=['Low','Medium','High','Critical'];
const NEXT={'Submitted':'Under Review','Under Review':'Verified','Assigned':'In Progress','In Progress':'Resolved','Resolved':'Closed'};
const RT={operator:['Submitted>Under Review','Under Review>Verified'],supervisor:['Submitted>Under Review','Under Review>Verified','Resolved>Closed'],admin:['Submitted>Under Review','Under Review>Verified','Resolved>Closed']};
const TABS={resident:[['new','Report incident'],['mine','My reports']],operator:[['queue','Report queue'],['dash','Dashboard']],supervisor:[['queue','Report queue'],['dash','Dashboard']],admin:[['queue','Report queue'],['dash','Dashboard'],['admin','Administration']],unit:[['queue','Assigned to my unit']]};
const now=()=>new Date().toISOString().slice(0,16).replace('T',' ');
const ago=h=>new Date(Date.now()-h*36e5).toISOString().slice(0,16).replace('T',' ');
function seed(){const t=now();return{me:null,n:7,
users:[{id:1,name:'Mina Park',email:'resident@demo.test',role:'resident'},{id:2,name:'Joon Lee',email:'resident2@demo.test',role:'resident'},{id:3,name:'Olivia (Operator)',email:'operator@demo.test',role:'operator'},{id:4,name:'Sam (Supervisor)',email:'supervisor@demo.test',role:'supervisor'},{id:5,name:'Fire & Rescue member',email:'unit@demo.test',role:'unit',unit:1},{id:6,name:'Ada (Admin)',email:'admin@demo.test',role:'admin'},{id:7,name:'Campus Security member',email:'unit2@demo.test',role:'unit',unit:2},{id:8,name:'Medical Response member',email:'unit3@demo.test',role:'unit',unit:3}],
units:[{id:1,name:'Fire & Rescue Unit',area:'Central',active:true},{id:2,name:'Campus Security',area:'North campus',active:true},{id:3,name:'Medical Response',area:'All areas',active:true}],
cats:['Fire','Medical','Traffic accident','Hazard','Crime / safety','Other'],
reports:[
{id:'SR-2026-0001',uid:1,cat:'Hazard',desc:'Broken glass and fallen branch blocking the footpath.',loc:'Main gate, east footpath',occ:'',lat:35.181,lng:129.074,status:'Submitted',pri:null,unit:null,created:ago(30),log:[{t,by:'Mina Park',text:'Report submitted'}]},
{id:'SR-2026-0002',uid:2,cat:'Traffic accident',desc:'Two cars collided at the crossing, no visible injuries.',loc:'Library crossing',occ:'',lat:35.1785,lng:129.0775,status:'Verified',pri:null,unit:null,created:ago(5),log:[{t,by:'Joon Lee',text:'Report submitted'},{t,by:'Olivia (Operator)',text:'Status: Submitted → Under Review'},{t,by:'Olivia (Operator)',text:'Status: Under Review → Verified'}]},
{id:'SR-2026-0003',uid:1,cat:'Fire',desc:'Smoke smell coming from the storage room, building B.',loc:'Building B, ground floor',occ:'',lat:35.18,lng:129.0765,status:'Assigned',pri:'High',unit:1,created:ago(3),log:[{t,by:'Mina Park',text:'Report submitted'},{t,by:'Sam (Supervisor)',text:'Assigned to Fire & Rescue Unit, priority High'}]},
{id:'SR-2026-0004',uid:2,cat:'Crime / safety',desc:'Suspicious person trying bicycle locks near the racks.',loc:'North campus bike racks',occ:'',lat:35.1825,lng:129.0755,status:'Assigned',pri:'Medium',unit:2,created:ago(30),log:[{t,by:'Joon Lee',text:'Report submitted'},{t,by:'Sam (Supervisor)',text:'Assigned to Campus Security, priority Medium'}]},
{id:'SR-2026-0005',uid:1,cat:'Medical',desc:'A student fainted in the cafeteria and is conscious but dizzy.',loc:'Cafeteria entrance',occ:'',lat:35.179,lng:129.073,status:'Assigned',pri:'High',unit:3,created:ago(5),log:[{t,by:'Mina Park',text:'Report submitted'},{t,by:'Sam (Supervisor)',text:'Assigned to Medical Response, priority High'}]},
{id:'SR-2026-0006',uid:2,cat:'Hazard',desc:'Fallen branch and broken glass on the path by the main gate.',loc:'Main gate footpath',occ:'',lat:35.1811,lng:129.0741,status:'Submitted',pri:null,unit:null,created:ago(2),log:[{t,by:'Joon Lee',text:'Report submitted'}]},
{id:'SR-2026-0007',uid:1,cat:'Traffic accident',desc:'Collision at the library crossing, one driver looks shaken.',loc:'Library crossing',occ:'',lat:35.1784,lng:129.0774,status:'Submitted',pri:null,unit:null,created:ago(50),log:[{t,by:'Mina Park',text:'Report submitted'}]}],
notifs:[],prov:{ch:'email',up:true},outbox:[],lang:'en',theme:'auto'}}
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}if(!S)S=seed();
let view=null,sel=null,f={q:'',s:''};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s),me=()=>S.users.find(u=>u.id===S.me),unitName=id=>(S.units.find(u=>u.id===id)||{}).name||'—';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.k);toast.k=setTimeout(()=>t.hidden=true,3200)}
const deny=m=>{toast('Denied: '+m);return false};
const find=id=>S.reports.find(r=>r.id===id);
function log(r,text){r.log.push({t:now(),by:me().name,text})}
function notify(r,msg){S.notifs.push({uid:r.uid,rid:r.id,msg,t:now()});try{extNotify(r,msg)}catch(e){console.error('notification failed (workflow continues)',e)}}
