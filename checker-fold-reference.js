// 入力・示唆の開閉状態はページ内でのみ保持。参照は共通部品に任せる。
window.CheckerFoldReference=function(config,foldTabs){
  const pages=config.pages, opened=new Set();
  config.pages=(ctx,card)=>pages(ctx,card).map((render,tab)=>()=>{
    if(foldTabs&&!foldTabs.includes(tab))return render();
    const html=render();
    if(typeof document==='undefined'||render===card||html.includes("<checker-reference>"))return html;
    const template=document.createElement('template');
    template.innerHTML=html;
    template.content.querySelectorAll('section.sec').forEach((section,index)=>{
      const header=section.querySelector(':scope > .sec-h');
      if(!header)return;
      const key=tab+'-'+index;
      const box=document.createElement('details'),title=document.createElement('summary');
      box.className='sec trio-fold';
      for(const attr of section.attributes)if(attr.name!=='class')box.setAttribute(attr.name,attr.value);
      box.dataset.trio=key;
      box.open=opened.has(key);
      title.append(...header.childNodes);
      header.remove();
      box.append(title,...section.childNodes);
      section.replaceWith(box);
    });
    return template.innerHTML;
  });
  if(typeof document!=='undefined'){
    document.addEventListener('toggle',event=>{
      const box=event.target,key=box.dataset?.trio;
      if(key&&box.isConnected)box.open?opened.add(key):opened.delete(key);
    },true);
    // ＋直後の再描画でも最新状態を復元
    document.addEventListener('click',()=>{
      document.querySelectorAll('#main [data-trio]').forEach(box=>{
        if(box.open)opened.add(box.dataset.trio);else opened.delete(box.dataset.trio);
      });
    },true);
  }
};
window.checkerRefTools=function(){
  const {render,table,panel}=window.CheckerReference;
  const pair=(title,a,b,rows,note='',open=false)=>panel(title,table([a,b],rows,true)+(note?'<p>'+note+'</p>':''),open);
  const signTables=groups=>groups.map(([title,rows,note],i)=>pair(title,'表示','示唆',rows.map(([,name,meaning])=>[name,meaning]),note,i===0)).join('');
  const matrix=(labels,rows,format)=>table(['設定',...labels],rows.map((r,i)=>[i+1,...r.map(format)]));
  const pct=(labels,rows)=>matrix(labels,rows,n=>n.toFixed(1)+'%');
  const freq=(labels,rows)=>matrix(labels,rows,n=>'1/'+n.toFixed(1));
  const odds=(labels,rows)=>panel('初当り確率・出玉率',matrix([...labels,'出玉率'],rows,(n,i)=>i===2?n.toFixed(1)+'%':'1/'+n.toFixed(1)),true);
  return {render,table,panel,pair,signTables,pct,freq,odds};
};
