/* SafeRoute prototype – app shell: render() router, reset, start-up
   Classic script (shared globals); loaded in order from index.html. */
function resetAll(){S=seed();view=null;sel=null;f={q:'',s:''};mode='login';save();boot();toast('Demo data reset')}
function render(){const u=me();authBar();if(!u){$('#nav').innerHTML='';$('#main').innerHTML=authHTML();return}const T=TABS[u.role];
 
 if(!view||!T.some(t=>t[0]===view))view=T[0][0];
 $('#nav').innerHTML=T.map(t=>`<button class="tab ${t[0]===view?'on':''}" ${t[0]===view?'aria-current="page"':''} onclick="view='${t[0]}';sel=null;render()">${t[1]}</button>`).join('');
 const m=$('#main');
 if(view==='new'){m.innerHTML=formHTML();mapInit('pickmap',[],setPin);drawPv()}else if(view==='dash')m.innerHTML=dashHTML();else if(view==='admin')m.innerHTML=adminHTML();
 else{m.innerHTML=listHTML();drawList();drawDetail()}}
boot();
render();
applyTheme();if(typeof document!=='undefined'&&document.documentElement)document.documentElement.lang=S.lang||'en';startI18n();
