(function scienceApp(){
  "use strict";
  const {lessons,subject,book,bookUrl,jp,jpUrl,jpAuthors,advancedUrl,advanced}=JSON.parse(document.querySelector('#curriculum').textContent);
  const main=document.querySelector('#content'), warning=document.querySelector('#warning');
  const entries=lessons.flatMap(lesson=>lesson.steps.map((step,index)=>({lesson,step,index,id:lesson.id+"."+index})));
  const prefix="tomolab.science.v1."+subject+".", memory=new Map();
  function read(key,fallback=null){
    if(memory.has(key))return memory.get(key);
    try{return JSON.parse(localStorage.getItem(prefix+key))??fallback}catch{return fallback}
  }
  function save(key,value){
    try{localStorage.setItem(prefix+key,JSON.stringify(value));memory.delete(key)}catch{memory.set(key,value);warning.hidden=false}
  }
  const escape=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const state=id=>read("step."+id,{});
  const normalized=v=>v.normalize("NFKC").replace(/[−–]/g,"-").replace(/\s/g,"").toLowerCase();
  const isNumeric=v=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v);
  function matches(input,answers){
    const v=normalized(input);
    return answers.some(answer=>{const a=normalized(answer);return v===a||(isNumeric(v)&&isNumeric(a)&&Number(v)===Number(a))});
  }
  function localDay(){return new Date().toLocaleDateString("sv-SE")}
  const route=(lesson,index)=>"#learn/"+lesson.id+"/"+index;
  function nextStep(lesson){const i=lesson.steps.findIndex((s,n)=>!state(lesson.id+"."+n).solved);return i<0?0:i}
  function done(lesson){return lesson.steps.filter((_,n)=>state(lesson.id+"."+n).solved).length}
  function row(e){return `<a class="row" href="${route(e.lesson,e.index)}">${escape(e.lesson.title)} · 小問${e.index+1}<br><small>${escape(e.step.q)}</small></a>`}
  function home(){
    const total=entries.filter(e=>state(e.id).solved).length;
    const last=read("last"), resumed=entries.find(e=>e.id===last&&!state(e.id).solved)||entries.find(e=>!state(e.id).solved)||entries[0];
    const cards=lessons.map(l=>`<article class="card" data-topic="${l.topic}" data-level="${l.level}"><span class="meta">${l.topic}　·　${l.level}</span><h3><a href="${route(l,nextStep(l))}">${l.title}</a></h3><small>${l.source}</small><progress aria-label="単元の進捗" max="${l.steps.length}" value="${done(l)}"></progress><small>${done(l)} / ${l.steps.length} 小問</small></article>`).join("");
    main.innerHTML=`<section class="hero"><div><h1>理三${subject==="physics"?"物理":"化学"}演習帳</h1><p>${subject==="physics"?"力学から原子まで、現象を式にする練習。":"溶液から高分子まで、物質の変化を式で追う練習。"}<br>${book} の例題・図を日本語の小問で解く。</p><a class="btn" href="${route(resumed.lesson,resumed.index)}">${total===entries.length?"もう一度解く":last?"続きから解く":"最初の例題を解く"} →</a></div><div class="progress"><strong>${total} / ${entries.length}</strong><small>正解した小問</small><progress aria-label="全体の進捗" max="${entries.length}" value="${total}"></progress></div></section><div class="heading"><h2>単元一覧</h2><div><label>分野 <select id="topic"><option>すべて</option>${[...new Set(lessons.map(l=>l.topic))].map(v=>`<option>${v}</option>`).join("")}</select></label> <label>段階 <select id="level"><option>すべて</option><option>入門</option><option>基礎</option><option>応用</option></select></label></div></div><div class="cards">${cards}</div><p id="empty" hidden>この条件に該当する単元はありません。</p>`;
    function filter(){let visible=0;for(const card of main.querySelectorAll(".card")){card.hidden=["topic","level"].some(k=>{const v=main.querySelector("#"+k).value;return v!=="すべて"&&card.dataset[k]!==v});if(!card.hidden)visible++}main.querySelector("#empty").hidden=visible>0}
    main.querySelectorAll("select").forEach(s=>s.onchange=filter);
  }
  function learn(l,i){
    const step=l.steps[i],id=l.id+"."+i,record=state(id);
    save("last",id);
    const adjacent=i+1<l.steps.length?route(l,i+1):lessons[lessons.indexOf(l)+1]?route(lessons[lessons.indexOf(l)+1],0):"#home";
    main.innerHTML=`<span class="meta">${l.level}　/　${l.topic}</span><h1>${l.title}</h1><p class="context">${l.prompt}</p><nav class="steps" aria-label="小問">${l.steps.map((s,j)=>`<a href="${route(l,j)}" ${j===i?'aria-current="step"':""}>${state(l.id+"."+j).solved?"✓ ":""}${j+1}</a>`).join("")}</nav><section class="panel"><div class="meta">小問 ${i+1} / ${l.steps.length}</div><h2>${step.q}</h2><form id="grade"><label>答え（問題で指定した単位・形式）<br><input id="answer" autocomplete="off" required maxlength="100"></label> <button>採点する</button></form><div class="actions"><button class="secondary" id="hint">ヒント</button><button class="secondary" id="show">解き方を見る</button></div><div id="response" aria-live="polite"></div><a class="btn secondary" href="${adjacent}">${i+1<l.steps.length?"次の小問":adjacent==="#home"?"単元一覧":"次の単元"} →</a></section><details class="panel"><summary>途中式・考え方を記録</summary><label for="note">自分の答案</label><textarea id="note"></textarea><small>入力するとこのブラウザに保存されます。</small></details><div class="panel small"><strong>この小問の出典</strong><br><a href="${l.url}">${book}　${l.source}</a><br>例題・図をもとに条件の整理、途中計算、発展の問いを加えました。<br>日本語で復習　<a href="${jpUrl}">${jp}　${l.chapter}</a></div>`;
    const note=main.querySelector("#note"), answer=main.querySelector("#answer"), response=main.querySelector("#response");
    note.value=read("note."+id,"");note.oninput=()=>save("note."+id,note.value);
    function log(result){
      const prev=state(id);
      const attempt=result!=="show";const good=result==="right";
      save("step."+id,{solved:prev.solved||good,review:!good,tries:(prev.tries||0)+(attempt?1:0),updated:localDay()});
      const k="day."+localDay(),day=read(k,{graded:0,right:0});
      if(attempt)save(k,{graded:day.graded+1,right:day.right+(good?1:0)});
      const days=read("days",[]);if(!days.includes(localDay()))save("days",[...days,localDay()]);
    }
    main.querySelector("#hint").onclick=()=>{response.textContent=step.hint};
    function solution(lead){response.innerHTML=`<div class="feedback"><strong>${lead}</strong><p>答え　${escape(step.answers[0])}</p><p>${step.why}</p></div>`}
    main.querySelector("#show").onclick=()=>{log("show");solution("解き方 · 復習ノートに追加しました")};
    main.querySelector("#grade").onsubmit=ev=>{
      ev.preventDefault();if(!answer.value.trim())return;
      const correct=matches(answer.value,step.answers);log(correct?"right":"wrong");
      if(correct){solution("正解");main.querySelector('[aria-current="step"]').textContent="✓ "+(i+1);answer.disabled=true;main.querySelector("#grade button").disabled=true}
      else{response.textContent="もう一度。"+step.hint;answer.focus();answer.select()}
    };
    if(record.review)response.textContent="復習中の小問です。もう一度、自力で解いてみよう。";
  }
  function books(){main.innerHTML=`<h1>参考図書・過去問</h1><section class="panel"><h2>演習の出題元</h2><a class="book-title" href="${bookUrl}">${book}</a><p>各単元のリンクから原書の例題・図を読めます。</p>${lessons.map(l=>`<div class="row"><a href="${l.url}">${l.source}</a>　${l.title}</div>`).join("")}</section><section class="panel"><h2>日本語で復習する</h2><p><a class="book-title" href="${jpUrl}">${jp}</a><br>${jpAuthors} 著／旺文社。演習画面に対応する章を記載。</p><p><a class="book-title" href="${advancedUrl}">${advanced}</a><br>数研出版。該当分野のA問題を解き、次にB問題で考え方を組み合わせる。</p></section><section class="panel"><h2>東大の問題で試す</h2><p><a href="https://www.u-tokyo.ac.jp/ja/admissions/undergraduate/r8_exam.html">東京大学 2026年度 第2次学力試験問題</a>　·　<a href="https://www.u-tokyo.ac.jp/ja/admissions/undergraduate/e02_07_25.html">解答等</a></p><p>理科の${subject==="physics"?"物理":"化学"}を解いたら、学習記録に年度・大問・所要時間を残せます。</p></section>`}
  function journal(){
    const days=read("days",[]).slice().sort().reverse(), paper=read("paper",[]);
    main.innerHTML=`<h1>学習記録</h1><section class="panel"><h2>日別の演習</h2>${days.length?days.map(d=>{const r=read("day."+d,{right:0,graded:0});return `<div class="row">${escape(d)}　採点 ${r.graded} 回 ／ 正解 ${r.right} 回</div>`}).join(""):"最初の小問を解くと、ここに記録が付きます。"}</section><section class="panel"><h2>確認テストの履歴</h2>${read("tests",[]).slice().reverse().map(t=>`<div class="row">${escape(t.day)}　${Number(t.score)} / 3 問正解</div>`).join("")||"受験すると得点が残ります。"}</section><section class="panel"><h2>参考書・過去問の記録</h2><form id="paper"><label>書名・年度・問題番号 <input name="ref" required maxlength="140"></label> <label>学習時間（分） <input type="number" name="minutes" required min="1" max="1440"></label><p><button>記録する</button></p></form>${paper.slice().reverse().map(r=>`<div class="row">${escape(r.day)}　${escape(r.ref)}　${Number(r.minutes)} 分</div>`).join("")}</section>`;
    main.querySelector("#paper").onsubmit=e=>{e.preventDefault();const d=new FormData(e.target),ref=d.get("ref").trim();if(!ref)return;save("paper",[...read("paper",[]),{ref,day:localDay(),minutes:Number(d.get("minutes"))}]);journal()};
  }
  let quizTimer;
function quiz(){
  let test=read("quiz");
  const intro='<h1>確認テスト</h1><p>異なる3単元の最終小問を、ヒントなしで解きます。制限時間は10分です。</p>';
  function start(){const pool=[...lessons];const ids=[];while(ids.length<3){const l=pool.splice(Math.floor(Math.random()*pool.length),1)[0];ids.push(l.id+"."+(l.steps.length-1))}save("quiz",{ids,start:Date.now(),answers:["","",""],finished:false});quiz()}
  if(!test){main.innerHTML=intro+'<button id="start">テストを始める</button>';main.querySelector("#start").onclick=start;return}
  const qs=test.ids.map(id=>entries.find(e=>e.id===id));
  function finish(){const current=read("quiz");if(current.finished){quiz();return}test=current;test.finished=true;test.score=0;qs.forEach((e,i)=>{const ok=matches(test.answers[i],e.step.answers);if(ok)test.score++;const prev=state(e.id);save("step."+e.id,{...prev,solved:prev.solved||ok,review:!ok,tries:(prev.tries||0)+1,updated:localDay()})});save("quiz",test);const d=localDay(),days=read("days",[]),r=read("day."+d,{graded:0,right:0});save("day."+d,{graded:r.graded+3,right:r.right+test.score});if(!days.includes(d))save("days",[...days,d]);save("tests",[...read("tests",[]),{day:d,score:test.score}]);quiz()}
  if(test.finished){main.innerHTML='<h1>確認テストの結果</h1><p><strong>'+test.score+' / 3 問正解</strong></p>'+qs.map((e,i)=>`<article class="panel"><span class="meta">${e.lesson.topic}</span><h2>${e.lesson.title}</h2><p>${e.step.q}</p><p>あなたの答え　${escape(test.answers[i]||"未回答")}　／　正答　${escape(e.step.answers[0])}</p><p>${e.step.why}</p><a href="${route(e.lesson,e.index)}">出典・小問に戻る</a></article>`).join("")+'<button id="start">別の3問を解く</button>';main.querySelector("#start").onclick=start;return}
  const seconds=()=>Math.max(0,Math.ceil((test.start+600000-Date.now())/1000));
  if(!seconds()){finish();return}
  main.innerHTML=intro+'<strong id="clock"></strong><form id="quiz-form">'+qs.map((e,i)=>`<article class="panel"><span class="meta">第${i+1}問　${e.lesson.topic}</span><h2>${e.lesson.title}</h2><p class="context">${e.lesson.prompt}</p><label>${e.step.q}<br><input data-i="${i}" maxlength="100" value="${escape(test.answers[i])}"></label><p class="meta">出典　<a href="${e.lesson.url}">${book}　${e.lesson.source}</a></p></article>`).join("")+'<button>提出して採点</button></form>';
  const tick=()=>{const t=seconds();if(!t){clearInterval(quizTimer);finish();return}main.querySelector("#clock").textContent="残り "+Math.floor(t/60)+"分 "+String(t%60).padStart(2,"0")+"秒"};
  tick();quizTimer=setInterval(tick,1000);
  main.querySelector("#quiz-form").oninput=e=>{if(!seconds()){clearInterval(quizTimer);finish();return}test.answers[Number(e.target.dataset.i)]=e.target.value;save("quiz",test)};
  main.querySelector("#quiz-form").onsubmit=e=>{e.preventDefault();clearInterval(quizTimer);finish()};
}
  function render(){
    clearInterval(quizTimer);
    const [page,id,n]=(location.hash.slice(1)||"home").split("/");
    const l=lessons.find(v=>v.id===id);const index=Number(n);
    document.querySelectorAll(".tabs a").forEach(a=>{if(a.hash==="#"+(page==="learn"?"home":page))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
    if(page==="learn"&&l&&Number.isInteger(index)&&l.steps[index])learn(l,index);
    else if(page==="quiz")quiz();
    else if(page==="books")books();
    else if(page==="review"){const due=entries.filter(e=>state(e.id).review);main.innerHTML=`<h1>復習ノート</h1><div class="panel">${due.length?`<strong>解き直す小問　${due.length}問</strong>`+due.map(row).join(""):"復習する小問はありません。間違えた小問や解き方を見た小問がここに集まります。"}</div>`}
    else if(page==="record")journal();
    else home();
  }
  window.addEventListener("hashchange",()=>{render();window.scrollTo(0,0);main.focus({preventScroll:true})});
  render();
})();
