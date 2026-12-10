/* SafeRoute prototype – Korean/English UI switch and light/dark/auto theme toggle
   Classic script (shared globals); loaded in order from index.html.
   How it works: English strings in the markup are the source text. When Korean is selected, every visible
   text node, placeholder and aria-label is translated through the dictionaries below (user-entered content is
   never translated). KX = whole-text matches only (short/ambiguous words); KO = phrase matches, longest first. */
const KX={up:'정상',down:'중단',none:'없음',sent:'전송됨',failed:'실패',email:'이메일',sms:'SMS',To:'수신',When:'시각',Ref:'번호',Message:'메시지',
 unit:'부서',resident:'주민',operator:'운영자',supervisor:'감독관',admin:'관리자'};
const KO={
'academic prototype':'학술용 프로토타입','Skip to main content':'본문으로 건너뛰기',
'SafeRoute is an academic prototype, not an emergency dispatch service. In a real emergency, contact your official emergency number. All data here is fictional and stays in your browser.':'세이프루트는 학술용 프로토타입이며 긴급 출동 서비스가 아닙니다. 실제 응급 상황에서는 공식 긴급 전화번호로 연락하세요. 이곳의 모든 데이터는 가상이며 브라우저에만 저장됩니다.',
'Prototype login: accounts and password hashes live only in this browser, so this is not real security. Server-side checks from the spec are simulated in the service functions.':'프로토타입 로그인: 계정과 비밀번호 해시는 이 브라우저에만 저장되므로 실제 보안이 아닙니다. 명세의 서버 측 검사는 서비스 함수에서 모의로 수행됩니다.',
'Reset demo data':'데모 데이터 초기화','Demo data reset':'데모 데이터가 초기화되었습니다',
'Theme: Auto':'테마: 자동','Theme: Light':'테마: 밝게','Theme: Dark':'테마: 어둡게',
'Report incident':'사고 신고','My reports':'내 신고','Report queue':'신고 대기열','Dashboard':'대시보드','Administration':'관리','Assigned to my unit':'우리 부서 배정 건',
'Create a resident account':'주민 계정 만들기','Log in':'로그인','Log out':'로그아웃','Sign up':'회원가입','Full name':'이름','Email':'이메일','Password':'비밀번호',' (8+ characters)':' (8자 이상)','Confirm password':'비밀번호 확인',
'Create an account':'계정 만들기','I already have an account':'이미 계정이 있어요','Demo accounts':'데모 계정','(password Demo#1234)':'(비밀번호 Demo#1234)',
'Invalid email or password.':'이메일 또는 비밀번호가 올바르지 않습니다.','Enter your name and a valid email.':'이름과 올바른 이메일을 입력하세요.','Password must be at least 8 characters.':'비밀번호는 8자 이상이어야 합니다.','Passwords do not match.':'비밀번호가 일치하지 않습니다.','That email is already registered.':'이미 등록된 이메일입니다.','Account created. Welcome,':'계정이 만들어졌습니다. 환영합니다,',
'Fire & Rescue unit':'소방·구조대','Campus Security unit':'캠퍼스 보안팀','Medical Response unit':'의료 대응팀','Fire & Rescue Unit':'소방·구조대','Campus Security':'캠퍼스 보안팀','Medical Response':'의료 대응팀',
'Fire & Rescue member':'소방·구조대 담당자','Campus Security member':'캠퍼스 보안팀 담당자','Medical Response member':'의료 대응팀 담당자',
'Resident':'주민','Operator':'운영자','Supervisor':'감독관','Admin':'관리자',
'Report an incident':'사고 신고하기','Category':'분류','Select…':'선택…','Description':'설명','Location':'위치','When did it occur? (optional)':'발생 시각 (선택)','Submit report':'신고 제출',
'Building, street or landmark':'건물, 거리 또는 랜드마크','Pin the location on the map (optional if you typed a location)':'지도에서 위치를 핀으로 지정 (위치를 입력했다면 선택)','No pin set.':'핀이 지정되지 않았습니다.','Pin set at':'핀 위치:',
'Photo evidence (optional, up to 2)':'사진 증거 (선택, 최대 2장)','Offline map grid (OpenStreetMap loads when online)':'오프라인 지도 격자 (온라인이면 OpenStreetMap 표시)','Campus map. Click to place a pin.':'캠퍼스 지도. 클릭하여 핀을 지정하세요.',
'Choose a category.':'분류를 선택하세요.','Describe the incident (at least 10 characters).':'사고를 설명해 주세요 (10자 이상).','Enter a location or drop a pin on the map.':'위치를 입력하거나 지도에 핀을 지정하세요.',
'Fire':'화재','Medical':'의료','Traffic accident':'교통사고','Hazard':'위험 요소','Crime / safety':'범죄/안전','Other':'기타',
'Submitted':'접수됨','Under Review':'검토 중','Verified':'확인됨','Assigned':'배정됨','In Progress':'처리 중','Resolved':'해결됨','Closed':'종료','Rejected':'반려됨',
'Critical':'긴급','High':'높음','Medium':'보통','Low':'낮음','Unset':'미설정','Not set':'미설정',
'Incident queue':'사고 대기열','Incidents for':'담당 사고:','Search reports…':'신고 검색…','Search':'검색','All statuses':'전체 상태','Filter by status':'상태별 필터',
'Category':'분류','Priority:':'우선순위:','Priority':'우선순위','Status':'상태','Waiting':'대기 시간','Overdue':'기한 초과','Possible duplicate':'중복 가능성',
'No reports to show.':'표시할 신고가 없습니다.','Select a report to see its details and history.':'신고를 선택하면 상세 내용과 이력이 표시됩니다.','Notifications':'알림','Incident map':'사고 지도','Unit:':'부서:','occurred':'발생',
'Mark as duplicate':'중복으로 표시','Mark as ':'다음 상태로 변경: ','Assign to response unit':'대응 부서에 배정','Assign':'배정','Clarification requested:':'추가 정보 요청:','Request clarification':'추가 정보 요청',
'Question for the resident':'주민에게 보낼 질문','Send request':'요청 보내기','Reply to operator':'운영자에게 답변','Your reply':'답변 내용','Send reply':'답변 보내기','Reply sent':'답변을 보냈습니다',
'Possible duplicates':'중복 가능 신고','Reject report':'신고 반려','Reason (required)':'사유 (필수)','Reject':'반려','Audit history':'감사 이력',
'Report submitted':'신고 접수','Status:':'상태:','Reason:':'사유:','Resident replied:':'주민 답변:','Assigned to':'배정 대상:','Priority set to':'우선순위 설정:','priority':'우선순위','Duplicate of':'중복 대상:',
'Management summary':'관리 요약','reports in total':'건의 신고','By status':'상태별','By category':'분류별','By priority':'우선순위별','By location':'위치별','Trends':'추이',
'open report(s) past their response target':'건의 열린 신고가 대응 목표 시간을 초과함','Reports per day (last 7 days)':'일별 신고 (최근 7일)','Open workload per response unit':'대응 부서별 처리 중 업무량','Export (CSV)':'내보내기 (CSV)','No data.':'데이터 없음.',
'User roles':'사용자 역할','Response units':'대응 부서','Deactivate':'비활성화','Activate':'활성화','New unit name':'새 부서 이름','Add unit':'부서 추가','Incident categories':'사고 분류','New category':'새 분류','Add category':'분류 추가',
'Notifications (email / SMS simulation)':'알림 (이메일/SMS 시뮬레이션)','Channel':'채널','Provider status':'제공자 상태',
'When the provider is down, reports and status changes keep working; messages are marked failed and can be re-sent.':'제공자가 중단되어도 신고와 상태 변경은 계속 작동하며, 메시지는 실패로 표시되어 재전송할 수 있습니다.','Retry failed messages':'실패한 메시지 재전송','message(s) re-sent':'건의 메시지를 재전송했습니다',
'is now':'현재 상태:','received.':'접수되었습니다.','was assigned to a response unit.':'대응 부서에 배정되었습니다.','was rejected:':'반려되었습니다:','more information requested.':'추가 정보가 요청되었습니다.',
'Report saved. Your reference number is':'신고가 저장되었습니다. 접수 번호:','Denied:':'거부됨:','Saved.':'저장되었습니다.'};
const KK=Object.keys(KO).sort((a,b)=>b.length-a.length);
function koT(s){const t=s.trim();if(!t)return s;if(KX[t]!==undefined)return s.replace(t,KX[t]);for(const k of KK)if(s.includes(k))s=s.split(k).join(KO[k]);return s}
function tx(n){const v=n.nodeValue;if(n._o===undefined||(v!==n._o&&v!==n._k))n._o=v;
 const p=n.parentNode;if(p&&p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',n._o.trim());   // keep option values in English
 const k=S.lang==='ko'?koT(n._o):n._o;n._k=k;if(n.nodeValue!==k)n.nodeValue=k}
function applyLang(root){if(typeof document==='undefined'||!document.createTreeWalker)return;const w=document.createTreeWalker(root,4);let n;
 while(n=w.nextNode()){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||!n.nodeValue.trim())continue;tx(n)}
 root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>{el._oa=el._oa||{};['placeholder','aria-label','title'].forEach(a=>{if(!el.hasAttribute(a))return;const v=el.getAttribute(a),o=el._oa[a];
  if(o===undefined||(v!==o.o&&v!==o.k))el._oa[a]={o:v};const k=S.lang==='ko'?koT(el._oa[a].o):el._oa[a].o;el._oa[a].k=k;if(v!==k)el.setAttribute(a,k)})})}
let obs=null,busy=false;
function startI18n(){if(typeof MutationObserver==='undefined'||typeof document==='undefined')return;const cfg={childList:true,subtree:true,characterData:true};
 obs=new MutationObserver(()=>{if(busy)return;busy=true;obs.disconnect();try{applyLang(document.body)}finally{obs.observe(document.body,cfg);busy=false}});obs.observe(document.body,cfg);applyLang(document.body)}
function setLang(l){S.lang=l;save();if(typeof document!=='undefined'&&document.documentElement)document.documentElement.lang=l;if(typeof document!=='undefined'&&document.body)applyLang(document.body)}
function applyTheme(){if(typeof document==='undefined'||!document.documentElement)return;const r=document.documentElement,t=S.theme||'auto';
 if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t);const b=$('#themeBtn');if(b)b.textContent='Theme: '+t[0].toUpperCase()+t.slice(1)}
function setTheme(){const o=['auto','light','dark'];S.theme=o[(o.indexOf(S.theme||'auto')+1)%3];save();applyTheme()}
