const aliases={'かのかり':'彼女、お借りします','アグネス':'大海 海物語','南国':'なんごく','SAO2':'ソードアートオンライン2','アサルトリリィ':'アサリリ アサルトリリー Lアサルトリリィ','モンスターハンターライズ':'サンブレイク モンハン','サンブレイク':'サンブレ','リコリコ':'リコリス','番長番付':'ばんちょう 番番','タクトオーパス':'タクト','ラグナドール':'ラグナ','魔法少女にあこがれて':'まほあこ','モンキーターン':'モンキー5','タコスロ':'たこすろ','マギアレコード':'マギレコ','ガンゲイル':'SAO GGO','ストリートファイター6':'SF6','北斗の拳':'ほくと 北斗転生','ジャグラー':'ジャグ','モンハン':'モンスターハンター サンブレイク','ゴジラ':'ゴジエヴァ','からくり':'カラクリ','リコリス':'リコリコ','東京喰種':'東京グール とうきょうぐーる','モンスターハンター':'モンハン','Vivy':'ビビ ヴィヴィ','ツインエンジェル':'ツイン2 スマスロ 快盗天使ツインエンジェル2','聖闘士星矢':'せいや','ゴジラ対':'ゴジエヴァ','彼女、お借りします':'かのかり','青春ブタ':'青ブタ','遊タイム':'ゆうたいむ','ゼーガペイン':'ゼーガ','ストリートファイター':'スト6'};
// 記録ツールの正式名に対応する旧表示名・検索語
const formerNames={
  "押忍！番長番付": "押忍！番長番付 番長番付 L押忍！番長番付 スマスロ番長番付",
  "LパチスロゼーガペインETR": "スマスロゼーガペインETR スマスロゼーガペインETR ゼーガペインETR",
  "ゴジラvsエヴァンゲリオン2": "Lパチスロ ゴジラ対エヴァンゲリオン2 Lパチスロ ゴジラ対エヴァンゲリオン2 ゴジエヴァ2",
  "L聖闘士星矢 黄金十二宮": "L聖闘士星矢 黄金十二宮 聖闘士星矢 黄金十二宮",
  "ラグナドール": "スマスロ ラグナドール スマスロ ラグナドール",
  "牙狼 闇を照らす者": "L牙狼 闇を照らす者 牙狼 L牙狼 闇を照らす者",
  "ガンゲイルオンライン": "Lソードアート・オンライン オルタナティブ ガンゲイル・オンライン GGO Lソードアート・オンライン オルタナティブ ガンゲイル・オンライン",
  "ViVY": "スロット Vivy -Fluorite Eye's Song- スロット Vivy -Fluorite Eye's Song- ビビ ヴィヴィ",
  "魔法少女にあこがれて": "L 魔法少女にあこがれて L 魔法少女にあこがれて まほあこ",
  "パリピ孔明": "スマスロパリピ孔明 スマスロパリピ孔明",
  "モンスターハンターライズ：サンブレイク": "スマスロ モンスターハンターライズ：サンブレイク モンスターハンターライズ　サンブレイク モンスターハンターサンブレイク モンスターハンターサンライズ サンブレイク スマスロ モンスターハンターライズ：サンブレイク モンハンサンブレイク モンスターハンターライズ　サンブレイク モンスターハンターサンブレイク モンスターハンターサンライズ サンブレイク スマスロ モンスターハンターライズ：サンブレイク",
  "転生王女と天才令嬢の魔法革命": "L転生王女と天才令嬢の魔法革命 L転生王女と天才令嬢の魔法革命",
  "Lマギアレコード": "スマスロ マギアレコード マギアレコード マギレコ スマスロ マギアレコード",
  "リコリス・リコイル": "スマスロ リコリス・リコイル リコリコ スマスロ リコリス・リコイル",
  "L青ブタ": "L青春ブタ野郎はバニーガール先輩の夢を見ない 青ブタ L青春ブタ野郎はバニーガール先輩の夢を見ない",
  "彼女、お借りします": "Lパチスロ 彼女、お借りします 彼女お借りします かのかり Lパチスロ 彼女、お借りします かのかり 彼女お借りします かのかり Lパチスロ 彼女、お借りします",
  "見える子ちゃん": "L見える子ちゃん L見える子ちゃん",
  "LBタコスロ": "スマスロ タコスロ タコスロ スマスロ タコスロ",
  "モグモグ風林火山 大海戦の巻": "Lモグモグ風林火山 大海戦の巻 Lモグモグ風林火山 大海戦の巻",
  "とんでもスキルで異世界放浪メシ": "Lとんでもスキルで異世界放浪メシ Lとんでもスキルで異世界放浪メシ とんスキ",
  "邪神ちゃんドロップキック": "L邪神ちゃんドロップキック L邪神ちゃんドロップキック",
  "とある魔術の禁書目録2": "Lとある魔術の禁書目録2 Lとある魔術の禁書目録2",
  "やじきた道中記参る！": "スマスロ やじきた道中記参る！ スマスロ やじきた道中記参る！",
  "甲鉄城のカバネリ 海門決戦": "スマスロ カバネリ海門決戦 甲鉄城のカバネリ海門決戦 カバネリ 海門決戦 スマスロ カバネリ海門決戦",
  "からくりサーカス2": "Lからくりサーカス2 からくりサーカス Lからくりサーカス2",
  "L戦国乙女5": "L戦国乙女5 戦国乙女5",
  "ソードアート・オンラインⅡ": "Lソードアート・オンラインII（SAO2） Lソードアート・オンラインII（SAO2） SAO2",
  "炎炎ノ消防隊2": "L炎炎ノ消防隊2 L炎炎ノ消防隊2",
  "Lタクトオーパス": "Lタクトオーパス デスティニー Lタクトオーパス デスティニー",
  "真打吉宗": "L真打吉宗 L真打吉宗",
  "ゴッドイーターリザレクション": "スマスロ ゴッドイーター リザレクション ゴッドイーター スマスロ ゴッドイーター リザレクション",
  "モンキーターンV": "スマスロ モンキーターンV モンキーターン スマスロ モンキーターンV",
  "L東京喰種": "スマスロ 東京喰種 東京喰種 スマスロ東京喰種 スマスロ 東京喰種",
  "ミリオンゴッド-神々の軌跡-": "スマスロ ミリオンゴッド ミリオンゴッド スマスロ ミリオンゴッド",
  "喰霊-零-Re": "Lパチスロ喰霊-零-Re Lパチスロ喰霊-零-Re",
  "PA大海物語WithアグネスPE": " PA大海物語 With アグネス・ラム PE PA大海物語Withアグネス・ラムPE PA大海物語Withアグネス・ラム Premium Edition アグネスPE",
  "南国育ち SPECIAL": " L南国育ち SPECIAL 南国育ちスペシャル 南国育ち L南国育ち SPECIAL"
};
for(const [name,terms] of Object.entries(formerNames)) aliases[name]=(aliases[name]||'')+' '+terms;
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
