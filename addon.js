(()=>{
// لكل 100 جم بعد الطبخ: [الاسم, kcal, بروتين جم, فوسفور مجم, ماء جم] — قيم تقريبية
const FOOD=[
 ['البروتين',[['ورك فراخ بدون جلد',179,24.8,230,66],['بياض بيض',52,10.9,15,88],['لحم بقري قليل الدهن',217,26,200,61],['صدر رومي',147,30,230,68],['أرنب',206,30,240,59],['بط بدون جلد',201,23.5,203,64]]],
 ['النشويات',[['رز أبيض',130,2.7,43,68],['بطاطس مسلوقة',87,1.9,44,77],['رز بني',123,2.7,103,70],['شعير',123,2.3,54,69]]],
 ['الخضار',[['كوسة',15,1.1,37,95],['فاصوليا خضرا',35,1.9,29,89],['جزر',35,0.8,30,90],['قرع',20,0.7,30,94]]],
 ['الدهون',[['دهن فراخ',900,0,0,0],['زيت دوار الشمس',884,0,0,0]]]
];
document.head.insertAdjacentHTML('beforeend',`<style>
html{scroll-behavior:smooth}
input,select,button{min-height:46px;border-radius:12px;transition:.2s}
input[type=checkbox]{min-height:0}
button:active{transform:scale(.97)}
.tag{border:1px solid var(--line);border-radius:16px;box-shadow:0 4px 14px #0001}
@media print{:root{--bg:#fff;--card:#fff;--ink:#000;--mute:#333;--pri:#0f5c63}button{display:none}.tag{box-shadow:none;break-inside:avoid}}
</style>`);
$('guide').insertAdjacentHTML('afterend',`<h2>اختار مكونات الأكل البيتي</h2><div class="g">${FOOD.map(([n,l],i)=>`<label>${n}<select id="i${i}">${l.map((x,j)=>`<option value="${j}">${x[0]}</option>`).join('')}</select></label>`).join('')}</div><div id="mix" aria-live="polite"></div>`);
document.querySelector('main').insertAdjacentHTML('beforeend','<button id="prt" style="margin-top:16px">🖨️ طباعة النتيجة / حفظ PDF</button>');
$('prt').onclick=()=>window.AndroidPrint?AndroidPrint.print():window.print();

function water(p,ml,label){
  const lo=p.ideal*(p.cat?45:50),hi=p.ideal*60,r=Math.round;
  return row('احتياج الماء الكلي يومياً',`${r(lo)} إلى ${r(hi)} مل`)
   +row(label,`${r(ml)} مل`)
   +row('المطلوب شربه تقريباً',`${r(Math.max(0,lo-ml))} إلى ${r(Math.max(0,hi-ml))} مل`);
}
function mix(){
  const p=plan();
  $('i1').options[2].disabled=!!(p&&p.ox);
  if(p&&p.ox&&$('i1').value==='2')$('i1').value='0';
  if(!p){$('mix').innerHTML='';return}
  let html='';
  if(p.c==='healthy')html='<div class="note-box">حساب الأكل البيتي متاح للحالات المرضية فقط. للسليم استخدم أكل متكامل جاهز.</div>';
  else{
    const key=(p.cat&&p.c==='ckd_diabetes'&&(p.st>=3||p.pr))?'ckd':p.c;
    const ratio=HOME[p.sp][key];
    const pick=FOOD.map(([,l],i)=>l[$('i'+i).value]);
    const per=n=>pick.reduce((s,x,i)=>s+x[n]*ratio[i]/100,0);
    const total=p.kcal/per(1)*100;
    const g=i=>total*ratio[i]/100;
    const prot=per(2)*total/100, ph=per(3)*total/100/1000;
    const check=(v,[lo,hi])=>{const x=v*1000/p.kcal;return lo!=null&&x<lo?' <span class="urgent">أقل من المطلوب</span>':hi!=null&&x>hi?' <span class="urgent">أعلى من المطلوب</span>':' ✓'};
    html=pick.map((x,i)=>ratio[i]?row(x[0],`${Math.round(g(i))} جم`):'').join('')
      +row('إجمالي الأكل يومياً',`${Math.round(total)} جم`)
      +row('البروتين',`${f(prot)} جم${check(prot,p.protein)}`)
      +row('الفوسفور',`${f(ph)} جم${check(ph,p.phos)}`)
      +water(p,per(4)*total/100,'ماء داخل الأكل البيتي')
      +'<div class="warn-box">الأوزان بعد الطبخ وتقديرية. الوصفة ناقصة كالسيوم وفيتامينات ومعادن (وتورين للقطط)، فلازم يراجعها طبيب بيطري. لو ظهر "أقل" أو "أعلى" متعتمدش عليها.</div>';
    if(p.alg)html+='<div class="note-box">في الحساسية: اختار بروتين الحيوان ما أكلوش قبل كده.</div>';
  }
  const k=num('fk'),m=num('fm');
  if(k>0&&m!=null&&m>=0&&m<100)html+='<h3>لو هتأكله من العلبة بدل البيتي</h3>'+water(p,p.kcal*100/k*m/100,'ماء داخل العلبة');
  html+='<div class="note-box">سيب ماء نظيف متاح دايماً ومتمنعوش. العطش الزيادة أو قلة الشرب محتاجين طبيب.</div>';
  $('mix').innerHTML=`<div class="tag">${html}</div>`;
}
document.addEventListener('input',mix);
$('ex').addEventListener('click',mix);
mix();
})();
