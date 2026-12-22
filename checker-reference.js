// Read-only reference panels. Only mounted inside the reference tab.
(function(){
  'use strict';
  const names=['基本スペック','設定差','設定示唆','実戦示唆'];
  function table(columns,rows,aligned=false){
    return '<table'+(aligned?' class="ref-short-labels"':'')+'><thead><tr>'+columns.map(x=>'<th scope="col">'+x+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function panel(label,body,open=false){
    return '<details'+(open?' open':'')+'><summary>'+label+'</summary>'+body+'</details>';
  }
  function hints(groups,keys,escape){
    return keys.map((key,i)=>{
      const group=groups[key];
      return panel(escape(group.label),table(['表示','意味・見分け方'],group.rows.map(([,label,note])=>
        [escape(label),escape(note||'―')]),key==='coin'||key==='ed')+(group.hint?'<p>'+escape(group.hint)+'</p>':''),i===0);
    }).join('');
  }
  function render(sections,sources){
    const labels=names.map((name,i)=>'ABCD'[i]+'　'+name);
    return '<checker-reference><div class="ref-buttons">'+labels.map((label,i)=>
      '<button type="button" data-ref="'+i+'">'+label+'</button>').join('')+'</div>'+
      sections.map((body,i)=>'<section><h2>'+labels[i]+'</h2>'+body+'</section>').join('')+
      '<footer>解析情報・出典'+sources+'</footer></checker-reference>';
  }
  window.CheckerReference={render,table,panel,hints};
  customElements.define('checker-reference',class extends HTMLElement{
    connectedCallback(){
      queueMicrotask(()=>{if(this.isConnected)this.bind();});
    }
    disconnectedCallback(){this.events?.abort();}
    bind(){
      this.events?.abort();
      this.events=new AbortController();
      const opts={signal:this.events.signal};
      const main=this.closest('main'), bar=this.querySelector('.ref-buttons');
      const buttons=[...bar.children], sections=[...this.querySelectorAll('section')];
      const distance=el=>el.getBoundingClientRect().top-main.getBoundingClientRect().top-bar.offsetHeight-8;
      let target=null;
      const mark=()=>{
        const bottom=main.scrollTop+main.clientHeight>=main.scrollHeight-1;
        const current=target??(bottom?3:sections.reduce((n,el,i)=>distance(el)<=2?i:n,0));
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(current===i)));
      };
      bar.addEventListener('click',e=>{
        const button=e.target.closest('[data-ref]');
        if(!button)return;
        target=Number(button.dataset.ref);
        main.scrollTop+=distance(sections[target]);
        mark();
      },opts);
      for(const type of ['wheel','touchstart','keydown','pointerdown']){
        document.addEventListener(type,()=>{target=null;},{...opts,passive:true});
      }
      main.addEventListener('scroll',mark,opts);
      this.addEventListener('toggle',mark,{...opts,capture:true});
      mark();
    }
  });
})();
