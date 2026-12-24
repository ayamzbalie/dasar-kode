const $=s=>document.querySelector(s);
let state=JSON.parse(localStorage.getItem("dasarkode")||"{}");
state.done=state.done||{};state.quiz=state.quiz||{};state.days=state.days||[];
const today=new Date().toDateString();if(!state.days.includes(today))state.days.push(today);
const save=()=>localStorage.setItem("dasarkode",JSON.stringify(state));save();
let filter="all",current=null,hintIdx=0,attempts=0;
function progress(){const d=Object.keys(state.done).length;$("#doneCount").textContent=d;$("#totalCount").textContent=CHALLENGES.length;
$("#barFill").style.width=(d/CHALLENGES.length*100)+"%";
const qs=Object.values(state.quiz);$("#quizScore").textContent=qs.length?`Kuis: ${qs.filter(Boolean).length}/${QUIZ.length} benar`:"Kuis: belum dikerjakan";
let streak=0;for(let i=0;;i++){const d=new Date(Date.now()-i*864e5).toDateString();if(state.days.includes(d))streak++;else if(i>0)break;}
$("#streak").textContent="Rangkaian hari: "+streak;}
$("#resetBtn").onclick=()=>{if(confirm("Atur ulang semua progres?")){state={done:{},quiz:{},days:[today]};save();progress();renderList();renderQuiz();}};
$("#roadmapGrid").innerHTML=TRACKS.map((t,i)=>`<div class="card"><span class="tag">${t.sem}</span><h3>${t.name}</h3><p>${t.desc}</p><p>${t.topics.join(" · ")}</p></div>`).join("");
$("#filters").innerHTML=[{id:"all",name:"Semua"},...TRACKS].map(t=>`<button data-f="${t.id}" class="${t.id==="all"?"active":""}">${t.short||t.name}</button>`).join("");
document.querySelectorAll("#filters button").forEach(b=>b.onclick=()=>{filter=b.dataset.f;document.querySelectorAll("#filters button").forEach(x=>x.classList.toggle("active",x===b));renderList();});
function renderList(){$("#challengeList").innerHTML=CHALLENGES.filter(c=>filter==="all"||c.track===filter).map(c=>`<button class="item ${current&&current.id===c.id?"active":""}" data-id="${c.id}">${state.done[c.id]?'<span class="done">Selesai</span> · ':""}${c.title}<small>${TRACKS.find(t=>t.id===c.track).name} · ${c.level}</small></button>`).join("");
document.querySelectorAll(".item").forEach(b=>b.onclick=()=>openChallenge(b.dataset.id));}
function openChallenge(id){current=CHALLENGES.find(c=>c.id===id);hintIdx=0;attempts=0;renderList();
$("#workPanel").innerHTML=`<span class="tag">${TRACKS.find(t=>t.id===current.track).name} · ${current.level}</span><h3>${current.title}</h3><p>${current.prompt}</p>
<label>1. Rencana pendekatanmu (wajib, minimal 20 karakter)</label>
<textarea id="plan" rows="3" placeholder="Contoh: saya akan memakai dua penunjuk karena... kompleksitasnya..."></textarea>
<label>2. Kodemu (JavaScript)</label>
<textarea id="code" class="code" disabled>${current.starter}</textarea>
<div class="row"><button id="runBtn" disabled>Jalankan &amp; uji</button><button class="ghost" id="hintBtn" disabled>Petunjuk bertahap</button></div>
<div id="hints"></div><div id="result"></div>`;
const plan=$("#plan"),code=$("#code");
plan.oninput=()=>{const ok=plan.value.trim().length>=20;code.disabled=!ok;$("#runBtn").disabled=!ok;$("#hintBtn").disabled=!ok;};
$("#hintBtn").onclick=()=>{if(hintIdx<current.hints.length){$("#hints").innerHTML+=`<div class="hint">Petunjuk ${hintIdx+1}: ${current.hints[hintIdx]}</div>`;hintIdx++;}
else $("#hints").innerHTML+=`<div class="hint">Petunjuk habis. Coba tulis pseudocode dari petunjuk terakhir, lalu terjemahkan baris demi baris. Solusi lengkap memang tidak disediakan — itu intinya.</div>`;};
$("#runBtn").onclick=run;}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function run(){attempts++;const code=$("#code").value;let fn;
try{fn=new Function(code+`;return ${current.fn};`)();}catch(e){show(false,"Error sintaks: "+e.message);return;}
if(typeof fn!=="function"){show(false,`Fungsi ${current.fn} tidak ditemukan.`);return;}
let pass=0,msgs=[];
for(const {args,exp} of current.tests){try{const got=fn(...JSON.parse(JSON.stringify(args)));
if(eq(got,exp)){pass++;msgs.push(`Lulus: ${current.fn}(${args.map(a=>JSON.stringify(a)).join(", ")}) = ${JSON.stringify(got)}`);}
else msgs.push(`Gagal: ${current.fn}(${args.map(a=>JSON.stringify(a)).join(", ")}) menghasilkan ${JSON.stringify(got)}, diharapkan ${JSON.stringify(exp)}`);}
catch(e){msgs.push("Error saat uji: "+e.message);}}
const all=pass===current.tests.length;
if(all){state.done[current.id]=true;save();progress();renderList();}
show(all,(all?`Semua ${pass} uji lulus. Kerja bagus — kamu menyelesaikannya dengan rencanamu sendiri.\n`:`${pass}/${current.tests.length} uji lulus. Percobaan ke-${attempts}. Baca kasus yang gagal, perbaiki satu hal, coba lagi.\n`)+msgs.join("\n"));}
function show(ok,text){$("#result").innerHTML=`<div class="result ${ok?"ok":"bad"}">${text.replace(/</g,"&lt;")}</div>`;}
function renderQuiz(){$("#quizPanel").innerHTML=QUIZ.map((q,i)=>`<div class="quiz-q">${i+1}. ${q.q}</div>`+q.o.map((o,j)=>{
const answered=i in state.quiz;let cls="opt";if(answered&&j===q.a)cls+=" correct";if(answered&&state.quiz[i]===false&&j===state["pick"+i])cls+=" wrong";
return `<button class="${cls}" data-q="${i}" data-o="${j}">${o}</button>`;}).join("")+(i in state.quiz?`<p class="sub">${q.x}</p>`:"")).join("");
document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const i=+b.dataset.q;if(i in state.quiz)return;
state.quiz[i]=+b.dataset.o===QUIZ[i].a;state["pick"+i]=+b.dataset.o;save();progress();renderQuiz();});}
progress();renderList();renderQuiz();
