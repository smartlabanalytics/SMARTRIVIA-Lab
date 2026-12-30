/* Data-driven compact homepage roster. Only published profiles, no invented portraits. */
(()=>{
 let request=null;
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function read(){
  if(!request)request=fetch('data/mentors.csv',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).then(parseCSV).then(rows=>rows.filter(r=>r.status.trim()==='published'&&r.id&&r.name).sort((a,b)=>(Number(a.sort_order)||999)-(Number(b.sort_order)||999))).catch(e=>{request=null;throw e});
  return request;
 }
 async function mount(){
  const root=document.getElementById('sl-home-mentors');if(!root)return;
  const vi=document.documentElement.lang==='vi',t=(en,vn)=>vi?vn:en;
  root.replaceChildren(node('p','sl-home-roster-status',t('Loading profiles…','Đang tải hồ sơ…')));
  try{
   const rows=await read();if(!root.isConnected)return;
   root.replaceChildren();
   for(const r of rows){
    const a=node('a','sl-home-mentor');a.href='profile.html?member='+encodeURIComponent(r.id);
    const box=node('span','sl-home-mentor-photo'), initials=node('span','sl-home-mentor-initial',r.name.trim().split(/\s+/).slice(-2).map(x=>x[0]).join(''));
    box.append(initials);
    if(/^assets\/(?:mentors\/)?[a-zA-Z0-9_.-]+$/.test(r.photo||'')){
     const im=node('img');im.alt=r.name;im.loading='lazy';im.decoding='async';
     im.addEventListener('load',()=>{im.classList.add('is-ready');initials.hidden=true},{once:true});
     im.addEventListener('error',()=>{im.remove();initials.hidden=false},{once:true});
     box.append(im);im.src=r.photo;
     if(im.complete&&im.naturalWidth){im.classList.add('is-ready');initials.hidden=true}
    }
    a.append(box,node('span','sl-home-mentor-name',r.name));root.append(a);
   }
   if(!rows.length)root.append(node('p','sl-home-roster-status',t('No published profiles.','Chưa có hồ sơ công khai.')));
  }catch{
   if(!root.isConnected)return;
   const retry=node('button','sl-home-roster-retry',t('Retry','Thử lại'));retry.type='button';retry.onclick=mount;
   root.replaceChildren(node('p','sl-home-roster-status',t('Profiles temporarily unavailable.','Tạm thời không tải được hồ sơ.')),retry);
  }
 }
 document.addEventListener('sl:route',mount);mount();
})();
