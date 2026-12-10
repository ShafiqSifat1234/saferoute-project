/* SafeRoute prototype – map picker/overview (Leaflet+OpenStreetMap when online, offline grid otherwise) and photo evidence
   Classic script (shared globals); loaded in order from index.html. */
const MC=[35.1796,129.0756],MB=0.012;let pin=null,pend=[],LM=null;
const g2xy=(la,ln)=>[(ln-MC[1])/(2*MB)+.5,.5-(la-MC[0])/(2*MB)];
function setPin(la,ln){pin={lat:la,lng:ln};const el=$('#pinfo');if(el)el.textContent='Pin set at '+la.toFixed(4)+', '+ln.toFixed(4)}
function mapGo(id){sel=id;drawList();drawDetail()}
function mapInit(id,pins,pick){const el=$('#'+id);if(!el)return;if(LM){try{LM.remove()}catch(e){}LM=null}
 if(typeof L!=='undefined'&&L.map){LM=L.map(el).setView(pin?[pin.lat,pin.lng]:MC,15);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(LM);
  pins.forEach(p=>{const m=L.marker([p.lat,p.lng]).addTo(LM).bindPopup(esc(p.label));m.on('click',()=>mapGo(p.id))});
  if(pick){let mk=pin?L.marker([pin.lat,pin.lng]).addTo(LM):null;LM.on('click',e=>{if(mk)LM.removeLayer(mk);mk=L.marker(e.latlng).addTo(LM);pick(e.latlng.lat,e.latlng.lng)})}return}
 let s='<svg viewBox="0 0 400 260" role="img" aria-label="Campus map. Click to place a pin." style="width:100%;height:100%;display:block;cursor:'+(pick?'crosshair':'default')+'"><rect width="400" height="260" fill="var(--bg)"/>';
 for(let i=1;i<10;i++)s+=`<line x1="${i*40}" y1="0" x2="${i*40}" y2="260" stroke="var(--bd)"/>`;for(let i=1;i<7;i++)s+=`<line x1="0" y1="${i*40}" x2="400" y2="${i*40}" stroke="var(--bd)"/>`;
 s+='<text x="8" y="16" fill="var(--mut)" font-size="11">Offline map grid (OpenStreetMap loads when online)</text>';
 const dot=(p,c)=>{const [x,y]=g2xy(p.lat,p.lng);return`<circle cx="${x*400}" cy="${y*260}" r="8" fill="${c}" stroke="#fff" stroke-width="2"${p.id?` style="cursor:pointer" onclick="event.stopPropagation();mapGo('${p.id}')"`:''}><title>${esc(p.label||'Selected location')}</title></circle>`};
 pins.forEach(p=>s+=dot(p,'#1d6b7e'));if(pick&&pin)s+=dot(pin,'#d93025');
 el.innerHTML=s+'</svg>';
 if(pick)el.querySelector('svg').onclick=e=>{const b=e.currentTarget.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;pick(MC[0]+MB*(.5-y)*2,MC[1]+MB*(x-.5)*2);mapInit(id,pins,pick)}}
function drawMap(rs){mapInit('qmap',rs.filter(r=>r.lat!=null).map(r=>({id:r.id,lat:r.lat,lng:r.lng,label:r.id+' · '+r.cat})),null)}
/* photo evidence: resized to small JPEGs so they fit in browser storage; max 2 per report */
function addPhotos(files){[...files].slice(0,2-pend.length).forEach(f=>{if(!f.type.startsWith('image/'))return;const im=new Image(),u=URL.createObjectURL(f);
 im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);pend.push(c.toDataURL('image/jpeg',.6));URL.revokeObjectURL(u);drawPv()};im.src=u})}
function drawPv(){const el=$('#pv');if(el)el.innerHTML=pend.map((p,i)=>`<span class="ph"><img src="${p}" alt="Evidence photo ${i+1}"><button class="btn alt" onclick="pend.splice(${i},1);drawPv()" aria-label="Remove photo ${i+1}">✕</button></span>`).join('')}
