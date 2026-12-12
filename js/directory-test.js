const aliases={'かのかり':'彼女、お借りします','アグネス':'大海 海物語','南国':'なんごく','SAO2':'ソードアートオンライン2','アサルトリリィ':'アサリリ','モンスターハンターライズ':'サンブレイク モンハン','サンブレイク':'サンブレ','リコリコ':'リコリス','番長番付':'ばんちょう 番番','タクトオーパス':'タクト','ラグナドール':'ラグナ','魔法少女にあこがれて':'まほあこ','モンキーターン':'モンキー5','タコスロ':'たこすろ','マギアレコード':'マギレコ','ガンゲイル':'SAO GGO','ストリートファイター6':'SF6','北斗の拳':'ほくと 北斗転生','ジャグラー':'ジャグ','モンハン':'モンスターハンター サンブレイク','ゴジラ':'ゴジエヴァ','からくり':'カラクリ','リコリス':'リコリコ','東京喰種':'東京グール とうきょうぐーる','モンスターハンター':'モンハン','Vivy':'ビビ ヴィヴィ','ツインエンジェル':'ツイン2','聖闘士星矢':'せいや','ゴジラ対':'ゴジエヴァ','彼女、お借りします':'かのかり','青春ブタ':'青ブタ','遊タイム':'ゆうたいむ','ゼーガペイン':'ゼーガ','ストリートファイター':'スト6'};
function norm(x){return x.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・、｜!！]/g,'')}
function searchTerms(q){return q.value.normalize('NFKC').trim().replace(/^(?:(?:スマスロ|パチスロ|すますろ|ぱちすろ|[Ll])\s*)+(?=[ぁ-んァ-ヶ一-龠A-Za-z])/,'').split(/\s+/).map(norm).filter(Boolean)}
function searchable(text){
 return norm(text+' '+Object.keys(aliases).filter(k=>text.includes(k)).map(k=>aliases[k]).join(' '));
}
function initDirectory(){
 const form=document.querySelector('#lookup');
 if(!form)return;
 const q=form.querySelector('input'),clear=form.querySelector('button'),status=document.querySelector('#count'),empty=document.querySelector('#empty');
 const items=[...document.querySelectorAll('[data-item]')].map(row=>({row,key:searchable(row.textContent+' '+row.dataset.item)}));
 const buttons=[...document.querySelectorAll('[data-kind]')];
 let active='';
 function update(){
  const terms=searchTerms(q);let count=0;
  for(const {row,key} of items){
   row.hidden=(active&&row.dataset.kindName!==active)||!terms.every(t=>key.includes(t));
   if(!row.hidden)count++;
  }
  clear.hidden=!q.value;empty.hidden=count!==0;
  status.textContent=count+' / '+items.length+status.dataset.unit;
  for(const btn of buttons)btn.setAttribute('aria-pressed',String(active===btn.dataset.kind));
 }
 function reset(){q.value='';active='';update();q.focus()}
 for(const btn of buttons)btn.onclick=()=>{active=btn.dataset.kind;update()};
 q.oninput=update;form.onreset=reset;form.onsubmit=e=>{e.preventDefault();update();q.blur()};
 empty.querySelector('button').onclick=reset;
 window.addEventListener('pageshow',update);form.hidden=false;update();
}
initDirectory();
