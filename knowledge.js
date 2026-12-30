/* Plain-text content renderer. No user HTML is injected and no third-party media loads automatically. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), vi=()=>document.documentElement.lang==='vi', t=(a,b)=>vi()?b:a;
  const labels={
    section:{all:['All resources','Tất cả'],methods:['Research Methods','Phương pháp nghiên cứu'],papers:['Paper Insights','Góc bình luận khoa học']},
    format:{guide:['Guide','Hướng dẫn'],analysis:['Analysis','Bài phân tích'],infographic:['Infographic','Hình ảnh / sơ đồ'],video:['Video','Video'],document:['Document','Tài liệu'],review:['Paper review','Review bài báo']},
    topic:{design:['Research design','Thiết kế nghiên cứu'],sem:['PLS-SEM & SEM','PLS-SEM & SEM'],qca:['QCA & fsQCA','QCA & fsQCA'],mcdm:['Decision science & MCDM','Khoa học quyết định & MCDM'],analytics:['Data analytics & AI','Phân tích dữ liệu & AI'],review:['Literature review','Tổng quan tài liệu'],dea:['DEA & efficiency','DEA & hiệu quả'],writing:['Academic writing','Viết học thuật'],other:['Other methods','Phương pháp khác']},
    level:{intro:['Introduction','Cơ bản'],intermediate:['Intermediate','Trung cấp'],advanced:['Advanced','Nâng cao']}
  };
  const label=(kind,key)=>{const x=labels[kind]?.[key];return x?t(...x):key};
  const field=(r,k)=>r[k+(vi()?'_vi':'_en')]||r[k+'_en']||'';
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const node=(tag,txt,cls)=>{let el=document.createElement(tag);if(txt!=null)el.textContent=txt;if(cls)el.className=cls;return el};
  const url=(r={})=>{const p=new URLSearchParams();if(r.section&&r.section!=='all')p.set('section',r.section);if(r.article)p.set('article',r.article);if(r.topic)p.set('topic',r.topic);if(r.format)p.set('format',r.format);if(r.query)p.set('q',r.query);return 'knowledge.html'+(p.size?'?'+p:'')};
  const safeExternal=v=>{try{const x=new URL(v);return x.protocol==='https:'&&!x.username&&!x.password?x.href:''}catch{return ''}};
  const safeImage=v=>/^assets\/knowledge\/[a-z0-9_-]+\.(png|webp|jpe?g|avif)$/i.test(v||'');
  const select=(id,kind,all,a)=>{const e=$(id);e.replaceChildren(new Option(all,''),...Object.keys(labels[kind]).map(k=>new Option(label(kind,k),k)));e.value=Object.hasOwn(labels[kind],a)?a:''};
  let records=[],ready=false,unavailable=false;
  const params=()=>new URLSearchParams(location.search);
  function state(){let p=params();return {section:['methods','papers'].includes(p.get('section'))?p.get('section'):'all',article:p.get('article')||'',topic:p.get('topic')||'',format:p.get('format')||'',query:(p.get('q')||'').slice(0,160)}}
  function setFilters(s){select('kh-topic','topic',t('All topics','Tất cả chủ đề'),s.topic);select('kh-format','format',t('All formats','Tất cả định dạng'),s.format);$('kh-query').value=s.query;$('kh-query').placeholder=t('Search topics, titles or papers','Tìm phương pháp, tiêu đề hoặc bài báo');$('kh-tabs').setAttribute('aria-label',t('Library sections','Chuyên mục'))}
  function readFilters(s){return {...s,topic:$('kh-topic').value,format:$('kh-format').value,query:$('kh-query').value.trim(),article:''}}
  function route(s,replace=false){history[replace?'replaceState':'pushState'](null,'',url(s));render();document.dispatchEvent(new Event('sl:route'))}
  function metadata(r){const m=node('div',null,'kh-card-meta');m.append(node('span',label('format',r.format),'kh-format'),node('span',label('topic',r.topic)),node('span',label('level',r.level)));return m}
  function card(r,s){const a=node('a',null,'kh-card');a.href=url({...s,article:r.id});if(safeImage(r.image)){const im=node('img');im.src=r.image;im.alt=field(r,'image_alt');im.loading='lazy';a.append(im)}const c=node('div',null,'kh-card-content');c.append(metadata(r),node('h3',field(r,'title')),node('p',field(r,'summary')),node('span',t('Read more →','Xem chi tiết →'),'kh-card-action'));a.append(c);return a}
  function showList(s){$('kh-list-view').hidden=false;$('kh-article-view').hidden=true;setFilters(s);const tabs=$('kh-tabs');tabs.replaceChildren();for(const k of Object.keys(labels.section)){let a=node('a',label('section',k));a.href=url({section:k});if(s.section===k)a.setAttribute('aria-current','page');tabs.append(a)}
    let matches=records.filter(r=>(s.section==='all'||r.section===s.section)&&(!$('kh-topic').value||r.topic===$('kh-topic').value)&&(!$('kh-format').value||r.format===$('kh-format').value)&&norm(s.query).split(/\s+/).filter(Boolean).every(q=>norm([r.title_en,r.title_vi,r.summary_en,r.summary_vi,r.topic,label('topic',r.topic),r.source_citation,r.body_en,r.body_vi].join(' ')).includes(q)));
    matches.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));$('kh-count').textContent=ready?t(matches.length+' resources',matches.length+' tài nguyên'):t('Loading…','Đang tải…');const list=$('kh-list');list.replaceChildren();if(unavailable)list.append(node('p',t('The library could not be loaded. Please refresh.','Chưa tải được thư viện. Vui lòng tải lại.'),'kh-empty'));else if(ready&&!matches.length)list.append(node('p',t('No matching resources. Try a different topic or clear filters.','Không tìm thấy tài nguyên. Thử chủ đề khác hoặc đặt lại bộ lọc.'),'kh-empty'));else matches.forEach(r=>list.append(card(r,s)));document.title=t('Knowledge Hub','Kho tri thức nghiên cứu')+' | SMARTRIVIA Lab'
  }
  function showArticle(s){$('kh-list-view').hidden=true;$('kh-article-view').hidden=false;$('kh-back').href=url({...s,article:''});let a=$('kh-article');a.replaceChildren();if(!ready){a.append(node('p',t('Loading…','Đang tải…')));return}let r=records.find(x=>x.id===s.article);if(!r){a.append(node('h2',t('Resource not available','Tài nguyên không khả dụng')),node('p',t('Return to the library to view published resources.','Quay lại thư viện để xem nội dung đã công bố.')));return}
    a.append(metadata(r),node('h2',field(r,'title'),'kh-article-title'),node('p',field(r,'summary'),'kh-article-deck'),node('p',r.date+' · '+field(r,'author'),'kh-article-meta'));
    if(safeImage(r.image)){let f=node('figure',null,'kh-article-image'),im=node('img');im.src=r.image;im.alt=field(r,'image_alt');f.append(im,node('figcaption',field(r,'image_alt')));a.append(f)}
    let body=node('div',null,'kh-article-body');for(const para of field(r,'body').split(/\n\s*\n/)){if(!para.trim())continue;const lines=para.split('\n');if(lines[0].startsWith('## ')){body.append(node('h3',lines.shift().slice(3)));if(lines.length)body.append(node('p',lines.join('\n')))}else body.append(node('p',para))}a.append(body);
    const actions=node('div',null,'kh-article-actions');const external=safeExternal(r.resource_url);if(external){let b=node('a',r.format==='video'?t('Watch video ↗','Xem video ↗'):t('Open resource ↗','Mở tài liệu ↗'),'kh-primary');b.href=external;b.target='_blank';b.rel='noopener noreferrer';actions.append(b)}
    if(safeImage(r.image)){const b=node('a',t('Download image','Tải hình ảnh'));b.href=r.image;b.download='';actions.append(b)}
    const print=node('button',t('Print / Save PDF','In / Lưu PDF'));print.type='button';print.onclick=()=>window.print();actions.append(print);
    const src=safeExternal(r.source_url);if(r.source_citation||src){const b=node('aside',null,'kh-source');b.append(node('strong',t(r.section==='papers'?'Original paper / source':'Reference / source',r.section==='papers'?'Bài báo gốc / nguồn':'Tham khảo / nguồn')),node('p',r.source_citation));if(src){let link=node('a',t('Open original source ↗','Mở nguồn gốc ↗'),'kh-card-action');link.href=src;link.target='_blank';link.rel='noopener noreferrer';b.append(link)}a.append(b)}a.append(actions);window.SLContentMedia?.render(a,"knowledge",r.id,vi());document.title=field(r,'title')+' | SMARTRIVIA Lab'
  }
  function render(){const s=state();if(s.article)showArticle(s);else showList(s)}
  $('kh-query').addEventListener('input',()=>{let s=readFilters(state());history.replaceState(null,'',url(s));const pos=$('kh-query').selectionStart;render();try{$('kh-query').setSelectionRange(pos,pos)}catch{}});
  for(const id of ['kh-topic','kh-format'])$(id).addEventListener('change',()=>route(readFilters(state()),true));
  $('kh-reset').onclick=()=>route({section:state().section},true);
  window.addEventListener('popstate',render);document.addEventListener('sl:language',render);
  render();
  fetch('data/knowledge.csv',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).then(text=>{records=parseCSV(text).filter(r=>r.status==='published'&&/^[a-z0-9][a-z0-9-]*$/.test(r.id)&&['methods','papers'].includes(r.section));ready=true;render()}).catch(()=>{ready=true;unavailable=true;render()});
})();
