const $=(s,e=document)=>e.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,8);
const today=()=>new Date().toISOString().slice(0,10);
const nowT=()=>new Date().toTimeString().slice(0,5);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function seed(){return{
 users:[{u:'admin',p:'admin123',role:'Admin',emp:'E1'},{u:'hr',p:'hr123',role:'HR Manager',emp:'E2'},{u:'asha',p:'emp123',role:'Employee',emp:'E3'}],
 depts:[{id:'D1',name:'Engineering',sup:'E1'},{id:'D2',name:'Human Resources',sup:'E2'},{id:'D3',name:'Finance',sup:''}],
 emps:[{id:'E1',name:'Ravi Kumar',email:'ravi@company.com',role:'Engineering Lead',dept:'D1',join:'2022-03-14'},
       {id:'E2',name:'Meera Nair',email:'meera@company.com',role:'HR Manager',dept:'D2',join:'2021-07-01'},
       {id:'E3',name:'Asha Rao',email:'asha@company.com',role:'Software Engineer',dept:'D1',join:'2023-01-09'}],
 att:[{id:uid(),emp:'E3',date:today(),in:'09:05',out:'',note:''}],
 reviews:[{id:uid(),emp:'E3',period:'2026 H1',rating:4,comment:'Delivers reliably and communicates well.'}],
 jobs:[{id:uid(),title:'Backend Developer',dept:'D1',cands:[{id:uid(),name:'Kiran P',stage:'Applied'},{id:uid(),name:'Divya S',stage:'Interview'}]}],
 docs:[{id:uid(),emp:'E3',type:'Certificate',title:'AWS Cloud Practitioner',file:'aws-cert.pdf',date:today()}]}}

let db,me=null,view='dash';
function load(){try{const s=localStorage.getItem('cms_db');if(s)return JSON.parse(s)}catch(e){}return seed()}
function save(){try{localStorage.setItem('cms_db',JSON.stringify(db))}catch(e){}}
db=load();
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',2200)}

const STAGES=['Applied','Screening','Interview','Offer','Hired'];
const NAV=[['dash','Dashboard',['Admin','HR Manager','Employee']],
 ['emps','Employees',['Admin','HR Manager']],
 ['depts','Departments',['Admin','HR Manager']],
 ['att','Attendance',['Admin','HR Manager','Employee']],
 ['perf','Performance',['Admin','HR Manager','Employee']],
 ['jobs','Recruitment',['Admin','HR Manager']],
 ['docs','Documents',['Admin','HR Manager','Employee']],
 ['users','Users &amp; Roles',['Admin']],
 ['backup','Backup',['Admin']]];
const isStaff=()=>me.role!=='Employee';
const ename=id=>(db.emps.find(e=>e.id===id)||{}).name||'—';
const dname=id=>(db.depts.find(d=>d.id===id)||{}).name||'—';
const mine=a=>isStaff()?a:a.filter(x=>x.emp===me.emp);

function render(){
 if(!me){return renderLogin()}
 const items=NAV.filter(n=>n[2].includes(me.role));
 if(!items.find(n=>n[0]===view))view='dash';
 $('#root').innerHTML=`<div class="app"><nav><div class="brand">🏢 CompanyHub</div>
 ${items.map(n=>`<a class="${n[0]===view?'on':''}" data-v="${n[0]}">${n[1]}</a>`).join('')}<div class="sp"></div>
 <a id="out">Sign out</a></nav><main><div class="top"><h1 style="margin:0">${items.find(n=>n[0]===view)[1]}</h1>
 <span class="pill">${esc(me.u)} · ${me.role}</span></div><div id="v"></div></main></div>`;
 document.querySelectorAll('nav a[data-v]').forEach(a=>a.onclick=()=>{view=a.dataset.v;render()});
 $('#out').onclick=()=>{me=null;render()};
 ({dash,emps,depts,att,perf,jobs,docs,users,backup})[view]($('#v'));
}

function renderLogin(reg){
 $('#root').innerHTML=`<div class="login"><h2>🏢 CompanyHub</h2><p style="color:var(--mut);margin-top:-6px">Company &amp; employee management</p>
 <form id="f" onsubmit="return false"><label>Username</label><input id="u" autocomplete="username"><label>Password</label><input id="p" type="password" autocomplete="current-password">
 ${reg?`<label>Full name</label><input id="n">`:''}
 <div class="err" id="e"></div>
 <div class="row"><button id="go">${reg?'Register':'Sign in'}</button><button class="ghost" id="sw" type="button">${reg?'Back to sign in':'Create account'}</button></div></form>
 <p style="font-size:12px;color:var(--mut);margin-top:16px">Demo logins: admin / admin123 · hr / hr123 · asha / emp123</p></div>`;
 $('#sw').onclick=()=>renderLogin(!reg);
 $('#go').onclick=()=>{
  const u=$('#u').value.trim(),p=$('#p').value;
  if(!u||!p){$('#e').textContent='Enter username and password.';return}
  if(reg){
   const n=$('#n').value.trim();
   if(!n){$('#e').textContent='Enter your full name.';return}
   if(p.length<6){$('#e').textContent='Password must be at least 6 characters.';return}
   if(db.users.find(x=>x.u===u)){$('#e').textContent='Username already taken.';return}
   const id='E'+uid();db.emps.push({id,name:n,email:'',role:'New employee',dept:'',join:today()});
   db.users.push({u,p,role:'Employee',emp:id});save();toast('Account created — sign in');renderLogin();return}
  const f=db.users.find(x=>x.u===u&&x.p===p);
  if(!f){$('#e').textContent='Invalid username or password.';return}
  me=f;view='dash';render()};
}

function table(cols,rows){return `<div class="scroll"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${cols.length}" style="color:var(--mut)">Nothing here yet.</td></tr>`}</tbody></table></div>`}
const opts=(arr,sel,blank)=>(blank?`<option value="">${blank}</option>`:'')+arr.map(([v,l])=>`<option value="${v}" ${v===sel?'selected':''}>${esc(l)}</option>`).join('');

function dash(el){
 const t=today(),present=db.att.filter(a=>a.date===t).length,hiring=db.jobs.length;
 const ratings=db.reviews.map(r=>r.rating),avg=ratings.length?(ratings.reduce((a,b)=>a+b,0)/ratings.length).toFixed(1):'–';
 let h='';
 if(isStaff()){h=`<div class="grid">
  <div class="card stat"><b>${db.emps.length}</b><span>Employees</span></div>
  <div class="card stat"><b>${db.depts.length}</b><span>Departments</span></div>
  <div class="card stat"><b>${present}</b><span>Present today</span></div>
  <div class="card stat"><b>${avg}</b><span>Average rating</span></div>
  <div class="card stat"><b>${hiring}</b><span>Open positions</span></div></div>
  <div class="card"><h3>Headcount by department</h3>${table(['Department','Supervisor','Employees'],db.depts.map(d=>`<tr><td>${esc(d.name)}</td><td>${esc(ename(d.sup))}</td><td>${db.emps.filter(e=>e.dept===d.id).length}</td></tr>`))}</div>`}
 else{const e=db.emps.find(x=>x.id===me.emp)||{};
  h=`<div class="card"><h3>Welcome, ${esc(e.name)}</h3><p style="margin:0;color:var(--mut)">${esc(e.role)} · ${esc(dname(e.dept))}<br>Joined ${esc(e.join)}</p></div>
  <div class="grid" style="margin-top:14px"><div class="card stat"><b>${mine(db.att).length}</b><span>Attendance records</span></div>
  <div class="card stat"><b>${mine(db.reviews).length}</b><span>Performance reviews</span></div>
  <div class="card stat"><b>${mine(db.docs).length}</b><span>Documents</span></div></div>`}
 el.innerHTML=h;
}

function emps(el){
 const draw=()=>{el.innerHTML=`<div class="card"><h3>Add new employee</h3><div class="form">
 <div><label>Name</label><input id="n"></div><div><label>Email</label><input id="m" type="email"></div>
 <div><label>Job title</label><input id="r"></div><div><label>Department</label><select id="d">${opts(db.depts.map(d=>[d.id,d.name]),'','Select…')}</select></div>
 <div><label>Joining date</label><input id="j" type="date" value="${today()}"></div><div><button id="add" style="width:100%">Add employee</button></div></div></div>
 <div class="card" style="margin-top:14px"><h3>All employees</h3>${table(['ID','Name','Email','Title','Department','Joined',''],db.emps.map(e=>`<tr><td>${e.id}</td><td>${esc(e.name)}</td><td>${esc(e.email)}</td><td>${esc(e.role)}</td><td>${esc(dname(e.dept))}</td><td>${e.join}</td><td><button class="sm danger" data-x="${e.id}">Remove</button></td></tr>`))}</div>`;
 $('#add',el).onclick=()=>{const n=$('#n',el).value.trim();if(!n)return toast('Name is required');
  db.emps.push({id:'E'+uid(),name:n,email:$('#m',el).value.trim(),role:$('#r',el).value.trim(),dept:$('#d',el).value,join:$('#j',el).value});save();toast('Employee added');draw()};
 el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(!confirm('Remove this employee?'))return;db.emps=db.emps.filter(e=>e.id!==b.dataset.x);save();draw()})};
 draw();
}

function depts(el){
 const draw=()=>{const E=db.emps.map(e=>[e.id,e.name]);
 el.innerHTML=`<div class="card"><h3>Create department</h3><div class="form"><div><label>Name</label><input id="dn"></div>
 <div><label>Supervisor</label><select id="ds">${opts(E,'','None')}</select></div><div><button id="da" style="width:100%">Create</button></div></div></div>
 <div class="card" style="margin-top:14px"><h3>Assign employees &amp; supervisors</h3>${table(['Department','Supervisor','Members'],db.depts.map(d=>`<tr><td>${esc(d.name)}</td>
 <td><select data-s="${d.id}">${opts(E,d.sup,'None')}</select></td><td>${db.emps.filter(e=>e.dept===d.id).map(e=>esc(e.name)).join(', ')||'—'}</td></tr>`))}
 <h3 style="margin-top:18px">Assign employee to department</h3><div class="form"><div><select id="ae">${opts(E,'')}</select></div><div><select id="ad">${opts(db.depts.map(d=>[d.id,d.name]),'')}</select></div><div><button id="ab" style="width:100%">Assign</button></div></div></div>`;
 $('#da',el).onclick=()=>{const n=$('#dn',el).value.trim();if(!n)return toast('Enter a name');db.depts.push({id:'D'+uid(),name:n,sup:$('#ds',el).value});save();draw()};
 el.querySelectorAll('[data-s]').forEach(s=>s.onchange=()=>{db.depts.find(d=>d.id===s.dataset.s).sup=s.value;save();toast('Supervisor updated');draw()});
 $('#ab',el).onclick=()=>{const e=db.emps.find(x=>x.id===$('#ae',el).value);if(e&&$('#ad',el).value){e.dept=$('#ad',el).value;save();toast('Assigned');draw()}}};
 draw();
}

function att(el){
 const draw=()=>{const t=today(),rec=db.att.find(a=>a.emp===me.emp&&a.date===t);
 el.innerHTML=`<div class="card"><h3>Today · ${t}</h3><div class="row">
 <button id="ci" ${rec?'disabled':''}>Log in${rec?' ('+rec.in+')':''}</button>
 <button id="co" class="ghost" ${(!rec||rec.out)?'disabled':''}>Log out${rec&&rec.out?' ('+rec.out+')':''}</button></div></div>
 <div class="card" style="margin-top:14px"><h3>Attendance records</h3>${table(['Employee','Date','In','Out','Correction note',''],mine(db.att).sort((a,b)=>b.date.localeCompare(a.date)).map(a=>`<tr><td>${esc(ename(a.emp))}</td><td>${a.date}</td><td>${a.in||'—'}</td><td>${a.out||'—'}</td><td>${esc(a.note)}</td><td><button class="sm ghost" data-c="${a.id}">Correct</button></td></tr>`))}</div>`;
 $('#ci',el).onclick=()=>{db.att.push({id:uid(),emp:me.emp,date:t,in:nowT(),out:'',note:''});save();draw()};
 $('#co',el).onclick=()=>{rec.out=nowT();save();draw()};
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const a=db.att.find(x=>x.id===b.dataset.c);
  const i=prompt('Corrected login time (HH:MM)',a.in);if(i===null)return;const o=prompt('Corrected logout time (HH:MM)',a.out);if(o===null)return;
  const n=prompt('Reason for correction','');a.in=i;a.out=o;a.note=n||'Corrected';save();draw()})};
 draw();
}

function stars(n){return '★'.repeat(n)+'☆'.repeat(5-n)}
function perf(el){
 const draw=()=>{el.innerHTML=(isStaff()?`<div class="card"><h3>Add performance review</h3><div class="form">
 <div><label>Employee</label><select id="pe">${opts(db.emps.map(e=>[e.id,e.name]),'')}</select></div>
 <div><label>Period</label><input id="pp" value="2026 H2"></div>
 <div><label>Rating</label><select id="pr">${[5,4,3,2,1].map(n=>`<option value="${n}">${n} – ${stars(n)}</option>`).join('')}</select></div>
 <div><label>Comment</label><input id="pc"></div><div><button id="pa" style="width:100%">Save review</button></div></div></div>`:'')+
 `<div class="card" style="margin-top:14px"><h3>${isStaff()?'All reviews':'My reviews'}</h3>${table(['Employee','Period','Rating','Comment'],mine(db.reviews).map(r=>`<tr><td>${esc(ename(r.emp))}</td><td>${esc(r.period)}</td><td class="warn">${stars(r.rating)}</td><td style="white-space:normal">${esc(r.comment)}</td></tr>`))}</div>`;
 if(isStaff())$('#pa',el).onclick=()=>{db.reviews.push({id:uid(),emp:$('#pe',el).value,period:$('#pp',el).value,rating:+$('#pr',el).value,comment:$('#pc',el).value});save();toast('Review saved');draw()}};
 draw();
}

function jobs(el){
 const draw=()=>{el.innerHTML=`<div class="card"><h3>Create job opening</h3><div class="form"><div><label>Title</label><input id="jt"></div>
 <div><label>Department</label><select id="jd">${opts(db.depts.map(d=>[d.id,d.name]),'')}</select></div><div><button id="ja" style="width:100%">Create opening</button></div></div></div>`+
 db.jobs.map(j=>`<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(j.title)} <span class="pill">${esc(dname(j.dept))}</span></h3>
 <div class="row"><input data-cn="${j.id}" placeholder="Candidate name" style="width:170px"><button class="sm" data-ca="${j.id}">Add candidate</button></div></div>
 <div class="kan" style="margin-top:12px">${STAGES.map((s,i)=>`<div class="col"><h4>${s}</h4>${j.cands.filter(c=>c.stage===s).map(c=>`<div class="item">${esc(c.name)}<div class="row" style="margin-top:6px">
 ${i>0?`<button class="sm ghost" data-mv="${c.id}" data-d="-1">←</button>`:''}${i<4?`<button class="sm ghost" data-mv="${c.id}" data-d="1">→</button>`:''}</div></div>`).join('')}</div>`).join('')}</div></div>`).join('');
 $('#ja',el).onclick=()=>{const t=$('#jt',el).value.trim();if(!t)return toast('Enter a title');db.jobs.push({id:uid(),title:t,dept:$('#jd',el).value,cands:[]});save();draw()};
 el.querySelectorAll('[data-ca]').forEach(b=>b.onclick=()=>{const n=$(`[data-cn="${b.dataset.ca}"]`,el).value.trim();if(!n)return;db.jobs.find(j=>j.id===b.dataset.ca).cands.push({id:uid(),name:n,stage:'Applied'});save();draw()});
 el.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{db.jobs.forEach(j=>j.cands.forEach(c=>{if(c.id===b.dataset.mv)c.stage=STAGES[STAGES.indexOf(c.stage)+ +b.dataset.d]}));save();draw()})};
 draw();
}

function docs(el){
 const draw=()=>{el.innerHTML=`<div class="card"><h3>Upload certificate / document</h3><div class="form">
 ${isStaff()?`<div><label>Employee</label><select id="de">${opts(db.emps.map(e=>[e.id,e.name]),'')}</select></div>`:''}
 <div><label>Type</label><select id="dt">${opts(['Certificate','ID proof','Offer letter','Other'].map(x=>[x,x]),'')}</select></div>
 <div><label>Title / details</label><input id="dtl"></div><div><label>File</label><input id="df" type="file"></div>
 <div><button id="du" style="width:100%">Upload</button></div></div>
 <p style="font-size:12px;color:var(--mut);margin-bottom:0">Demo note: only the file name and details are stored in this browser.</p></div>
 <div class="card" style="margin-top:14px"><h3>Documents</h3>${table(['Employee','Type','Details','File','Date',''],mine(db.docs).map(d=>`<tr><td>${esc(ename(d.emp))}</td><td>${esc(d.type)}</td><td>${esc(d.title)}</td><td>${esc(d.file)}</td><td>${d.date}</td><td><button class="sm danger" data-x="${d.id}">Delete</button></td></tr>`))}</div>`;
 $('#du',el).onclick=()=>{const f=$('#df',el).files[0],t=$('#dtl',el).value.trim();if(!t&&!f)return toast('Add details or a file');
  db.docs.push({id:uid(),emp:isStaff()?$('#de',el).value:me.emp,type:$('#dt',el).value,title:t,file:f?f.name:'—',date:today()});save();toast('Document stored');draw()};
 el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{db.docs=db.docs.filter(d=>d.id!==b.dataset.x);save();draw()})};
 draw();
}

function users(el){
 const draw=()=>{el.innerHTML=`<div class="card"><h3>Role-based access control</h3>${table(['Username','Employee','Role'],db.users.map(u=>`<tr><td>${esc(u.u)}</td><td>${esc(ename(u.emp))}</td><td><select data-u="${esc(u.u)}" style="width:auto">${opts(['Admin','HR Manager','Employee'].map(r=>[r,r]),u.role)}</select></td></tr>`))}
 <p style="font-size:13px;color:var(--mut);margin-bottom:0">Admin: everything. HR Manager: employees, departments, recruitment, reviews. Employee: own attendance, reviews and documents only.</p></div>`;
 el.querySelectorAll('[data-u]').forEach(s=>s.onchange=()=>{const u=db.users.find(x=>x.u===s.dataset.u);if(u===me&&s.value!=='Admin'&&!confirm('You will lose admin access. Continue?')){s.value='Admin';return}u.role=s.value;save();toast('Role updated');if(u===me)render()})};
 draw();
}

function backup(el){
 el.innerHTML=`<div class="card"><h3>Backup &amp; restore</h3><p style="color:var(--mut);margin-top:0">Copy the backup text and keep it somewhere safe. Paste it back here to restore all company data.</p>
 <textarea id="bk" rows="9" spellcheck="false"></textarea><div class="row" style="margin-top:10px"><button id="mk">Create backup</button><button class="ghost" id="cp">Copy</button><button class="ghost" id="rs">Restore from text</button><button class="danger" id="rd">Reset demo data</button></div></div>`;
 $('#mk',el).onclick=()=>{$('#bk',el).value=JSON.stringify(db,null,1);toast('Backup created')};
 $('#cp',el).onclick=()=>{$('#bk',el).select();try{document.execCommand('copy');toast('Copied')}catch(e){toast('Select and copy manually')}};
 $('#rs',el).onclick=()=>{try{const d=JSON.parse($('#bk',el).value);if(!d.emps||!d.users)throw 0;db=d;save();me=db.users.find(u=>u.u===me.u)||db.users[0];toast('Data restored');render()}catch(e){toast('Invalid backup text')}};
 $('#rd',el).onclick=()=>{if(!confirm('Reset all data to the demo set?'))return;db=seed();save();me=db.users[0];render()};
}
render();
