(()=>{'use strict';
let pending;const active=new WeakMap();
function parse(s){let rows=[],r=[],v='',quoted=false;for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}else if(!quoted&&c===','){r.push(v);v=''}else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&s[i+1]==='\n')i++;r.push(v);rows.push(r);r=[];v=''}else v+=c}if(v||r.length){r.push(v);rows.push(r)}let h=rows.shift()||[];h[0]=(h[0]||'').replace(/^\uFEFF/,'');return rows.filter(x=>x.length===h.length).map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]])))}
const node=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function external(s){try{let u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
const imagePath=s=>/^assets\/content-media\/[a-z0-9_-]+\.jpg$/.test(s);
function lightbox(host,rows,vi){
  const t=(en,vn)=>vi?vn:en,dialog=node('dialog',undefined,'sl-media-lightbox');
  dialog.setAttribute('aria-label',t('Image viewer','Trình xem ảnh'));
  const header=node('div',undefined,'sl-media-view-header'),counter=node('span'),close=node('button',t('Close ×','Đóng ×'));
  close.type='button';header.append(counter,close);
  const image=node('img'),caption=node('p'),credit=node('small'),nav=node('div',undefined,'sl-media-view-nav'),prev=node('button',t('← Previous','← Trước')),next=node('button',t('Next →','Tiếp →'));prev.type=next.type='button';nav.append(prev,next);dialog.append(header,image,caption,credit,nav);host.append(dialog);
  let index=0,trigger=null;
  function draw(i){index=(i+rows.length)%rows.length;const r=rows[index],c=vi?r.caption_vi:r.caption_en;counter.textContent=(index+1)+' / '+rows.length;image.src=r.target;image.alt=c;caption.textContent=c;credit.textContent=r.credit;prev.disabled=next.disabled=rows.length<2}
  close.onclick=()=>dialog.close();prev.onclick=()=>draw(index-1);next.onclick=()=>draw(index+1);
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();draw(index-1)}if(e.key==='ArrowRight'){e.preventDefault();draw(index+1)}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus()});
  return (i,button)=>{if(typeof dialog.showModal!=='function'){window.open(rows[i].target,'_blank','noopener,noreferrer');return}trigger=button;draw(i);dialog.showModal();close.focus()};
}
window.SLContentMedia={async render(host,type,id,vi){
 const request=Symbol();active.set(host,request);try{
 pending??=fetch('data/content-media.csv',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Media unavailable');return r.text()}).then(parse).catch(()=>[]);
 const rows=(await pending).filter(r=>r.status==='published'&&r.parent_type===type&&r.parent_id===id).sort((a,b)=>Number(a.position)-Number(b.position));
 if(!host.isConnected||active.get(host)!==request)return;host.querySelectorAll(":scope > .sl-content-media").forEach(n=>n.remove());if(!rows.length)return;
 const images=rows.filter(r=>r.kind==='image'&&imagePath(r.target)),links=rows.filter(r=>['video','document','link'].includes(r.kind)&&external(r.target));
 const sec=node('section',undefined,'sl-content-media');
 if(images.length){
   sec.append(node('h2',vi?'Thư viện ảnh':'Photo gallery'));const grid=node('div',undefined,'sl-content-media-grid sl-media-photos');sec.append(grid);
   const open=lightbox(sec,images,vi);
   images.forEach((r,i)=>{const caption=vi?r.caption_vi:r.caption_en,card=node('figure'),button=node('button',undefined,'sl-media-photo'),img=node('img');button.type='button';button.setAttribute('aria-label',(vi?'Xem ảnh: ':'View image: ')+caption);img.src=r.target;img.alt=caption;img.loading='lazy';img.decoding='async';button.append(img);button.onclick=()=>open(i,button);card.append(button,node('figcaption',caption),node('small',r.credit));grid.append(card)});
 }
 if(links.length){sec.append(node('h2',vi?'Tài liệu và liên kết':'Related resources'));const grid=node('div',undefined,'sl-content-media-grid');
 for(const r of links){let caption=vi?r.caption_vi:r.caption_en,card=node('figure'),a=node('a',({video:vi?'Xem video':'Watch video',document:vi?'Mở tài liệu':'Open document',link:vi?'Mở liên kết':'Open link'})[r.kind]+' ↗');a.href=external(r.target);a.rel='noopener noreferrer';a.target='_blank';card.append(a,node('figcaption',caption),node('small',r.credit));grid.append(card)}sec.append(grid)}
 if(sec.children.length)host.append(sec);
 }catch{}
}};
})();
