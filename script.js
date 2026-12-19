(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- starter decks (sample content) ---------- */
var STARTER = {
  js:{name:"💻 JavaScript",tag:"JavaScript",cards:[
    {q:"let, const aur var mein sabse bada farak kya hai?",a:"let/const block-scoped hote hain, var function-scoped. const ki value dobara assign nahi hoti.",ex:"const pi = 3.14; // pi = 3 → error"},
    {q:"=== aur == mein kya antar hai?",a:"=== type bhi check karta hai (strict), == type convert karke compare karta hai. Hamesha === use karo.",ex:"0 == '0' → true, 0 === '0' → false"},
    {q:"Array ke har item ko badal kar nayi array banani ho to?",a:"map() use karo — ye har item par function chalakar nayi array return karta hai, original nahi badalta.",ex:"[1,2,3].map(n => n*2) // [2,4,6]"},
    {q:"Promise ke teen states kaun se hain?",a:"Pending (chal raha hai), Fulfilled (ho gaya), Rejected (fail ho gaya).",ex:"fetch(url).then(...).catch(...)"},
    {q:"Closure kya hota hai?",a:"Jab inner function apne outer function ke variables ko yaad rakhta hai, chahe outer function khatam ho gaya ho.",ex:"Counter banane mein kaam aata hai."},
    {q:"DOM mein id se element kaise pakdein?",a:"document.getElementById('id') ya document.querySelector('#id').",ex:"querySelector CSS selectors leta hai."},
    {q:"Arrow function aur normal function mein ek farak?",a:"Arrow function ka apna 'this' nahi hota — wo bahar wale scope ka this use karta hai.",ex:"const add = (a,b) => a+b;"},
    {q:"localStorage mein data kitne din rehta hai?",a:"Jab tak user khud clear na kare — browser band karne par bhi rehta hai. Sirf strings save hoti hain.",ex:"localStorage.setItem('k','v')"},
    {q:"Event bubbling kya hai?",a:"Event pehle target element par, phir uske parents par upar tak jaata hai. stopPropagation() se roka ja sakta hai.",ex:"Button click → div → body tak."},
    {q:"async/await kyun use karte hain?",a:"Promise wale code ko seedha, padhne-layak tareeke se likhne ke liye — bina .then() ki chain ke.",ex:"const data = await res.json();"}
  ]},
  english:{name:"🗣️ English Words",tag:"English",cards:[
    {q:"“Reluctant” ka matlab?",a:"Man na hona / hichkichahat ke saath — jo karna na chahe.",ex:"He was reluctant to speak in public."},
    {q:"“Inevitable” ka matlab?",a:"Jo hona tay hai, jise taala nahi ja sakta.",ex:"Change is inevitable."},
    {q:"“Crucial” ka matlab?",a:"Bahut hi zaroori, faisla-kun.",ex:"Sleep is crucial for health."},
    {q:"“Ambiguous” ka matlab?",a:"Jiske do matlab nikal sakte hain — saaf nahi.",ex:"His answer was ambiguous."},
    {q:"“Diligent” ka matlab?",a:"Mehnati aur dhyaan se kaam karne wala.",ex:"A diligent student revises daily."},
    {q:"“Obvious” ka matlab?",a:"Saaf dikhai dene wala, jisme shak na ho.",ex:"It was obvious he was tired."},
    {q:"“Frequent” ka matlab?",a:"Aksar hone wala, baar-baar.",ex:"Frequent breaks help focus."},
    {q:"“Generous” ka matlab?",a:"Dil ka bada, dene mein aage.",ex:"She is generous with her time."},
    {q:"“Curious” ka matlab?",a:"Janne ki ichha rakhne wala, jigyasu.",ex:"Curious minds ask questions."},
    {q:"“Confident” ka matlab?",a:"Khud par bharosa rakhne wala.",ex:"Practice makes you confident."}
  ]},
  india:{name:"🇮🇳 India GK",tag:"India GK",cards:[
    {q:"Bharat ka Rashtriya Pashu kaun sa hai?",a:"Bengal Tiger (Panthera tigris).",ex:"Project Tiger 1973 mein shuru hua tha."},
    {q:"Bharat ki sabse lambi nadi kaun si hai?",a:"Ganga — lagbhag 2,525 km lambi.",ex:"Gangotri se Bay of Bengal tak."},
    {q:"Samvidhan Diwas kab manaya jata hai?",a:"26 November — 1949 mein isi din Samvidhan apnaya gaya tha.",ex:"Lagu hua 26 January 1950 ko."},
    {q:"Bharat ka pehla upgrah (satellite) kaun sa tha?",a:"Aryabhata, 1975 mein launch hua tha.",ex:"Naam prasiddh ganitagya Aryabhata par."},
    {q:"Sabse bada rajya (area mein) kaun sa hai?",a:"Rajasthan.",ex:"Rajdhani: Jaipur."},
    {q:"“Jana Gana Mana” kisne likha?",a:"Rabindranath Tagore ne.",ex:"1950 mein Rashtriya Gaan ghoshit hua."},
    {q:"Bharat mein kul kitne Rajya hain (2026)?",a:"28 Rajya aur 8 Kendra Shasit Pradesh.",ex:"J&K aur Ladakh 2019 mein alag hue."},
    {q:"Dandi March kis saal hua tha?",a:"1930 mein — Gandhi ji ne namak kanoon toda tha.",ex:"Sabarmati se Dandi, 385 km paidal."},
    {q:"Bharat ki sabse unchi choti kaun si hai?",a:"Kangchenjunga (8,586 m), Sikkim mein.",ex:"Duniya ki teesri sabse unchi choti."},
    {q:"ISRO ka mukhyalaya kahan hai?",a:"Bengaluru, Karnataka mein.",ex:"Sthapna 1969 mein hui thi."}
  ]},
  mine:{name:"⭐ Mera Deck",tag:"Mera card",cards:[]}
};

/* ---------- state ---------- */
var LS_KEY="yaaddost-v1";
var store={status:{},custom:[],best:0,streak:0};
try{
  var raw=localStorage.getItem(LS_KEY);
  if(raw){var p=JSON.parse(raw); if(p&&typeof p==="object") store=Object.assign(store,p);}
}catch(e){}
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(store));}catch(e){}}

var deckId="js", order=[], pos=0, onlyWeak=false, mode="study";
var $=function(id){return document.getElementById(id);};

function deckCards(id){
  if(id==="mine") return store.custom.slice();
  return STARTER[id].cards.map(function(c,i){
    return {q:c.q,a:c.a,ex:c.ex||"",tag:STARTER[id].tag,id:id+":"+i};
  });
}
function cardId(c){return c.id;}
function statusOf(c){return store.status[cardId(c)]||"";}

function visibleCards(){
  var cards=deckCards(deckId);
  var list=order.map(function(i){return cards[i];}).filter(Boolean);
  if(onlyWeak) list=list.filter(function(c){return statusOf(c)!=="known";});
  return list;
}
function resetOrder(){
  order=deckCards(deckId).map(function(_,i){return i;});
  pos=0;
}
function current(){var v=visibleCards();return v.length?v[Math.min(pos,v.length-1)]:null;}

/* ---------- rendering ---------- */
function renderChips(){
  var wrap=$("deckChips"); wrap.innerHTML="";
  Object.keys(STARTER).forEach(function(id){
    var n=deckCards(id).length;
    var b=document.createElement("button");
    b.type="button"; b.className="chip"+(id===deckId?" active":"");
    b.setAttribute("role","tab"); b.setAttribute("aria-selected",id===deckId?"true":"false");
    b.innerHTML="";
    b.appendChild(document.createTextNode(STARTER[id].name+" "));
    var s=document.createElement("small"); s.textContent="("+n+")"; b.appendChild(s);
    b.addEventListener("click",function(){
      if(deckId===id) return;
      deckId=id; onlyWeak=false; $("onlyWeakBtn").setAttribute("aria-pressed","false");
      resetOrder(); renderAll(); toast(STARTER[id].name+" deck khula. All the best! 💪");
    });
    wrap.appendChild(b);
  });
}

function countUp(el,to){
  var from=parseInt(el.textContent,10)||0;
  if(reduced||from===to){el.textContent=to;return;}
  var start=null,dur=650;
  function step(ts){
    if(!start)start=ts;
    var p=Math.min((ts-start)/dur,1), e=1-Math.pow(1-p,3);
    el.textContent=Math.round(from+(to-from)*e);
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function renderStats(){
  var cards=deckCards(deckId);
  var known=cards.filter(function(c){return statusOf(c)==="known";}).length;
  var pct=cards.length?Math.round(known/cards.length*100):0;
  countUp($("statTotal"),cards.length);
  countUp($("statKnown"),known);
  countUp($("statPct"),pct);
  countUp($("statQuiz"),store.best||0);
  $("streakNum").textContent=store.streak||0;
  $("progressFill").style.width=pct+"%";
  $("progressLabel").textContent=pct+"% pakka";
  $("progressBarWrap").setAttribute("aria-valuenow",pct);
  return {total:cards.length,known:known,pct:pct};
}

function statusBadge(c){
  var s=statusOf(c);
  return s==="known"?"✅ Pakka":(s==="learning"?"😬 Kachcha":"");
}

function renderCard(animate){
  var v=visibleCards(), c=current();
  var flip=$("flipCard");
  flip.classList.remove("flipped");
  if(!c){
    $("frontTag").textContent=STARTER[deckId].name;
    $("backTag").textContent=STARTER[deckId].name;
    $("frontStatus").textContent=""; $("backStatus").textContent="";
    if(deckId==="mine"&&deckCards("mine").length===0){
      $("frontText").textContent="Abhi yahan koi card nahi hai 🌱";
      $("backText").textContent="Neeche “Apna card banao” se pehla card add karo — sawaal tumhara, jawab tumhara.";
      $("backExample").textContent="";
      $("cardCounter").textContent="0 cards";
    }else{
      $("frontText").textContent="Sab pakka ho gaya! 🎉";
      $("backText").textContent="Is filter mein koi kachcha card nahi bacha. Quiz mode mein test le lo!";
      $("backExample").textContent="";
      $("cardCounter").textContent="Filter mein 0 cards";
    }
    return;
  }
  if(pos>=v.length)pos=v.length-1;
  $("cardCounter").textContent="Card "+(pos+1)+" of "+v.length+(onlyWeak?" (sirf kachche)":"");
  $("frontTag").textContent=c.tag||STARTER[deckId].tag;
  $("backTag").textContent=c.tag||STARTER[deckId].tag;
  $("frontStatus").textContent=statusBadge(c);
  $("backStatus").textContent=statusBadge(c);
  $("frontText").textContent=c.q;
  $("backText").textContent=c.a;
  $("backExample").textContent=c.ex?("💡 "+c.ex):"";
  if(animate&&!reduced){
    flip.classList.remove("slide-in"); void flip.offsetWidth; flip.classList.add("slide-in");
  }
}

function renderList(){
  var q=($("searchInput").value||"").trim().toLowerCase();
  var cards=deckCards(deckId);
  var list=$("cardList"); list.innerHTML="";
  var cur=current(), shown=0;
  cards.forEach(function(c,idx){
    if(q&&(c.q+" "+c.a).toLowerCase().indexOf(q)===-1)return;
    shown++;
    var li=document.createElement("li");
    if(cur&&cardId(cur)===cardId(c))li.className="current";
    var dot=document.createElement("span");
    dot.className="dot "+statusOf(c);
    dot.title=statusOf(c)==="known"?"Pakka":(statusOf(c)==="learning"?"Kachcha":"Abhi mark nahi");
    var btn=document.createElement("button");
    btn.type="button"; btn.className="jump";
    var qs=document.createElement("span"); qs.className="q"; qs.textContent=c.q;
    var as=document.createElement("span"); as.className="a"; as.textContent=c.a;
    btn.appendChild(qs); btn.appendChild(as);
    btn.addEventListener("click",function(){
      onlyWeak=false; $("onlyWeakBtn").setAttribute("aria-pressed","false");
      pos=order.indexOf(idx); if(pos<0)pos=0;
      setMode("study"); renderAll(true);
      $("studyPanel").scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});
    });
    li.appendChild(dot); li.appendChild(btn);
    if(deckId==="mine"){
      var del=document.createElement("button");
      del.type="button"; del.className="del"; del.textContent="Hatao";
      del.setAttribute("aria-label","Delete card: "+c.q);
      del.addEventListener("click",function(){
        store.custom=store.custom.filter(function(x){return x.id!==c.id;});
        delete store.status[c.id]; save(); resetOrder(); renderAll();
        toast("Card hata diya. 🗑️");
      });
      li.appendChild(del);
    }
    list.appendChild(li);
  });
  $("listEmpty").hidden=shown!==0;
}

function renderAll(animate){
  renderChips(); renderStats(); renderCard(animate); renderList();
}

var toastTimer=null;
function toast(msg){
  var t=$("toast"); t.textContent=msg;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){t.textContent="";},3600);
}

/* ---------- study actions ---------- */
function flip(){
  if(!current())return;
  $("flipCard").classList.toggle("flipped");
}
function move(dir){
  var v=visibleCards(); if(!v.length)return;
  pos=(pos+dir+v.length)%v.length;
  renderCard(true); renderList();
}
function judge(kind){
  var c=current(); if(!c){toast("Pehle ek card to banao ya deck chuno 🙂");return;}
  store.status[cardId(c)]=kind;
  if(kind==="known"){
    store.streak=(store.streak||0)+1;
    var pill=$("streakPill"); pill.classList.remove("pop"); void pill.offsetWidth; pill.classList.add("pop");
  }else{
    store.streak=0;
  }
  save();
  var st=renderStats();
  var v=visibleCards();
  if(kind==="known"&&st.total>0&&st.known===st.total){
    toast("🏆 Poora deck pakka! Quiz mode mein champion ban ke dikhao.");
  }else{
    toast(kind==="known"?"✅ Pakka! "+st.known+"/"+st.total+" ho gaye.":"😬 Koi baat nahi — ye card phir milega. Revision hi jaadu hai.");
  }
  if(v.length>1){
    if(onlyWeak&&kind==="known"){
      if(pos>=v.length)pos=v.length-1;
      renderCard(true);
    }else{
      move(1);
    }
  }else{
    renderCard(true);
  }
  renderList();
}
function shuffle(){
  for(var i=order.length-1;i>0;i--){
    var j=Math.floor(Math.random()*(i+1));
    var t=order[i];order[i]=order[j];order[j]=t;
  }
  pos=0; renderCard(true); renderList();
  toast("🔀 Deck shuffle ho gaya — naya order, nayi chunauti!");
}

/* ---------- quiz ---------- */
var quiz={qs:[],i:0,score:0,answered:false};
function shuffled(arr){
  var a=arr.slice();
  for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}
  return a;
}
function startQuiz(){
  var cards=deckCards(deckId);
  if(cards.length<4){
    toast("Quiz ke liye deck mein kam se kam 4 cards chahiye. Apne cards add karo! ✍️");
    setMode("study"); return;
  }
  var picked=shuffled(cards).slice(0,Math.min(8,cards.length));
  quiz.qs=picked.map(function(c){
    var wrong=shuffled(cards.filter(function(x){return x.id!==c.id;})).slice(0,3).map(function(x){return x.a;});
    return {q:c.q,answer:c.a,options:shuffled(wrong.concat([c.a]))};
  });
  quiz.i=0; quiz.score=0;
  $("quizIntro").hidden=true; $("quizDone").hidden=true; $("quizPlay").hidden=false;
  renderQuizQ();
}
function renderQuizQ(){
  var item=quiz.qs[quiz.i];
  quiz.answered=false;
  $("quizCounter").textContent="Sawaal "+(quiz.i+1)+" of "+quiz.qs.length;
  $("quizScore").textContent="Score "+quiz.score;
  $("quizFill").style.width=(quiz.i/quiz.qs.length*100)+"%";
  $("quizQuestion").textContent=item.q;
  $("quizFeedback").textContent="";
  $("quizNextBtn").hidden=true;
  $("quizNextBtn").textContent=quiz.i===quiz.qs.length-1?"Result dekho 🏁":"Agla sawaal →";
  var wrap=$("quizOptions"); wrap.innerHTML="";
  item.options.forEach(function(opt){
    var b=document.createElement("button");
    b.type="button"; b.className="quiz-opt"; b.textContent=opt;
    b.addEventListener("click",function(){answerQuiz(b,opt,item);});
    wrap.appendChild(b);
  });
}
function answerQuiz(btn,opt,item){
  if(quiz.answered)return;
  quiz.answered=true;
  var correct=opt===item.answer;
  if(correct)quiz.score++;
  Array.prototype.forEach.call($("quizOptions").children,function(b){
    b.disabled=true;
    if(b.textContent===item.answer)b.classList.add("correct");
    else if(b===btn)b.classList.add("wrong");
  });
  $("quizScore").textContent="Score "+quiz.score;
  $("quizFeedback").textContent=correct?"✅ Sahi jawab! Shabash.":"❌ Galat — sahi jawab hara (green) wala hai. Yaad kar lo!";
  $("quizFeedback").style.color=correct?"var(--forest2)":"var(--coral)";
  $("quizNextBtn").hidden=false;
  $("quizNextBtn").focus();
}
function finishQuiz(){
  $("quizPlay").hidden=true; $("quizDone").hidden=false;
  var total=quiz.qs.length, pct=Math.round(quiz.score/total*100);
  var isBest=quiz.score>(store.best||0);
  if(isBest){store.best=quiz.score; save();}
  $("quizBadge").textContent=pct===100?"🏆":(pct>=70?"🎉":(pct>=40?"💪":"🌱"));
  $("quizResultTitle").textContent=quiz.score+" / "+total+" sahi ("+pct+"%)";
  $("quizResultText").textContent=
    (pct===100?"Perfect score! Ye deck to tumne jeet liya.":pct>=70?"Bahut badhiya! Thoda sa revision aur full pakka.":pct>=40?"Achhi shuruaat — kachche cards revise karke phir try karo.":"Koi tension nahi, har champion yahin se shuru karta hai. Study mode mein palto!")+
    (isBest?" Naya best score save ho gaya ⭐":" Best score: "+(store.best||0));
  renderStats();
}

/* ---------- mode ---------- */
function setMode(m){
  mode=m;
  $("modeStudy").classList.toggle("active",m==="study");
  $("modeQuiz").classList.toggle("active",m==="quiz");
  $("modeStudy").setAttribute("aria-pressed",m==="study"?"true":"false");
  $("modeQuiz").setAttribute("aria-pressed",m==="quiz"?"true":"false");
  $("studyPanel").hidden=m!=="study";
  $("quizPanel").hidden=m!=="quiz";
  if(m==="quiz"){
    $("quizIntro").hidden=false; $("quizPlay").hidden=true; $("quizDone").hidden=true;
  }
}

/* ---------- wire up ---------- */
$("flipCard").addEventListener("click",flip);
$("flipCard").addEventListener("keydown",function(e){
  if(e.key==="Enter"||e.key===" "){e.preventDefault();flip();}
});
$("prevBtn").addEventListener("click",function(){move(-1);});
$("nextBtn").addEventListener("click",function(){move(1);});
$("knownBtn").addEventListener("click",function(){judge("known");});
$("learningBtn").addEventListener("click",function(){judge("learning");});
$("shuffleBtn").addEventListener("click",shuffle);
$("onlyWeakBtn").addEventListener("click",function(){
  onlyWeak=!onlyWeak;
  this.setAttribute("aria-pressed",onlyWeak?"true":"false");
  pos=0; renderCard(true); renderList();
  toast(onlyWeak?"🎯 Sirf kachche/unmarked cards dikh rahe hain.":"Poora deck wapas dikh raha hai.");
});
$("modeStudy").addEventListener("click",function(){setMode("study");});
$("modeQuiz").addEventListener("click",function(){setMode("quiz");});
$("startQuizBtn").addEventListener("click",startQuiz);
$("quizAgainBtn").addEventListener("click",startQuiz);
$("quizToStudyBtn").addEventListener("click",function(){setMode("study");});
$("quizNextBtn").addEventListener("click",function(){
  if(quiz.i>=quiz.qs.length-1)finishQuiz();
  else{quiz.i++;renderQuizQ();}
});
$("searchInput").addEventListener("input",renderList);
$("resetBtn").addEventListener("click",function(){
  if(!window.confirm("Saari progress (pakke/kachche marks, streak, quiz best) reset kar dein? Tumhare banaye cards safe rahenge."))return;
  store.status={}; store.streak=0; store.best=0; save();
  pos=0; renderAll(); toast("Progress reset. Nayi shuruaat, naya josh! 🌅");
});

$("addForm").addEventListener("submit",function(e){
  e.preventDefault();
  var q=$("addFront").value.trim(), a=$("addBack").value.trim(), tag=$("addTag").value.trim();
  var err=$("addError");
  if(q.length<3){err.textContent="Sawaal thoda bada likho (kam se kam 3 akshar).";$("addFront").focus();return;}
  if(a.length<2){err.textContent="Jawab bhi likho — bina jawab ke card kaisa? 🙂";$("addBack").focus();return;}
  err.textContent="";
  var card={id:"mine:"+Date.now(),q:q,a:a,ex:"",tag:tag||"Mera card"};
  store.custom.push(card); save();
  $("addFront").value=""; $("addBack").value=""; $("addTag").value="";
  deckId="mine"; onlyWeak=false; $("onlyWeakBtn").setAttribute("aria-pressed","false");
  resetOrder(); pos=order.length-1; setMode("study"); renderAll(true);
  toast("⭐ Card add ho gaya! “Mera Deck” mein ab "+store.custom.length+" card(s) hain.");
  $("studyPanel").scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});
});

document.addEventListener("keydown",function(e){
  var t=e.target;
  if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"))return;
  if(mode!=="study")return;
  if(e.key==="ArrowRight")move(1);
  else if(e.key==="ArrowLeft")move(-1);
  else if(e.key===" "&&t!==$("flipCard")){e.preventDefault();flip();}
  else if(e.key==="1")judge("learning");
  else if(e.key==="2")judge("known");
});

/* reveal on scroll */
var items=document.querySelectorAll(".reveal");
if(reduced||!("IntersectionObserver" in window)){
  items.forEach(function(el){el.classList.add("in");});
}else{
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}
    });
  },{threshold:.08});
  items.forEach(function(el){io.observe(el);});
}

resetOrder();
renderAll();
})();
