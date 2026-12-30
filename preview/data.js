(()=>{
document.addEventListener("submit",event=>event.preventDefault(),true);
const vi=location.search.includes('lang=vi'),t=(a,b)=>vi?a:b;
const time=new Date().toISOString(),dates={created_at:time,updated_at:time};
const settings={values:{'ui.language':vi?'vi':'en','ui.theme':'system','onboarding.completed':true}};
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{
 const mode=settings.values["ui.theme"];
 if(mode!=="system")setTimeout(()=>document.documentElement.dataset.theme=mode,0);
});
window.addEventListener("message",event=>{
 const {pmTheme,resolved}=event.data||{};
 if(event.source!==parent||!["light","dark","system"].includes(pmTheme)||!["light","dark"].includes(resolved))return;
 settings.values["ui.theme"]=pmTheme;
 document.documentElement.dataset.theme=resolved;
});
const collections=[t('Thiết kế','Design'),t('Công việc','Work'),t('Du lịch','Travel')].map((name,i)=>({id:String(i+1),name,color:['#407bfb','#e88712','#9750ec'][i],description:'',ai_disabled:false}));
const categoryIds={image:"sys-cat-images",url:"sys-cat-links",document:"sys-cat-documents",text:"sys-cat-notes"};
const titles=t(["Hình ảnh","Liên kết & Trang web","Tài liệu","Ghi chú & Văn bản"],["Images","Links & Websites","Documents","Notes & Text"]);
const descriptions=t(["Ảnh chụp màn hình, ảnh lưu từ web & Finder","Liên kết web, bookmark và URL lưu nhanh","Tài liệu PDF, Word, Excel, PowerPoint và tệp đính kèm","Đoạn trích, ghi chú nhanh, Markdown và code"],["Screenshots and images saved from the web or Finder","Web links, bookmarks and saved URLs","PDF, Word, Excel, PowerPoint and attachments","Clippings, quick notes, Markdown and code"]);
Object.values(categoryIds).forEach((id,i)=>collections.push({id,name:titles[i],description:descriptions[i],ai_disabled:false}));
let seq=0;
const make=(title,type,content,collection,thumbnail)=>({...dates,id:String(++seq),title,type,content,description:content,thumbnail,capture_method:'manual',status:'ready',tags:[],collections:collection?[collections[collection-1]]:[],extractions:[],ai_results:[],ai_disabled:false});
let items=[
make(t('Bình minh trên núi','Mountain sunrise'),'image',t('Ảnh nền cho trang chủ','Landing page background'),3,'../sky.jpg'),
make(t('Lịch họp dự án','Project meeting'),'text',t('Nhóm họp lúc 9 giờ sáng thứ Hai tại phòng A để duyệt thiết kế.','The team meets on Monday at 9 am in room A for a design review.'),2),
make('Pemory • App icon','image','Pemory',1,'../icon.png'),
{...make('Material Design','url','Design systems',1),source_url:'https://m3.material.io/',source_domain:'m3.material.io'},
{...make(t('Kế hoạch ra mắt.pdf','Launch plan.pdf'),'document',t('Ngày ra mắt dự kiến: 15/10.','Target launch date: October 15.'),2),mime_type:'application/pdf',original_name:'Plan.pdf'},
make(t('Lịch trình Đà Lạt','Đà Lạt itinerary'),'text',t('5 giờ sáng đón bình minh ở đồi chè Cầu Đất.','Sunrise at Cầu Đất tea hill at 5 am.'),3)];
const clean=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d');
const find=(q={})=>items.filter(i=>{
 const f=q.filters||{};
 return (f.include_trashed?i.status==='trashed':i.status!=='trashed')&&(!f.type?.length||f.type.includes(i.type))&&(!f.collection_ids?.length||f.collection_ids.includes(categoryIds[i.type])||i.collections.some(c=>f.collection_ids.includes(c.id)))&&clean([i.title,i.content,i.description,i.source_url,...i.tags.map(x=>x.name)].join(' ')).includes(clean(q.query||'').trim())
});
const discarded=make(t("Bản nháp cũ","Previous draft"),"text",t("Khôi phục để xem lại bản nháp.","Restore to review this draft."),2);
items.push({...discarded,status:"trashed",trashed_at:time});
const conversations=[];
function ask(input){
 const q=input.question,words=clean(q).split(/[^a-z0-9]+/).filter(w=>w.length>2);
 const ranked=find({filters:input.scope}).map(i=>({i,n:words.filter(w=>clean(i.title+' '+i.content).includes(w)).length})).sort((a,b)=>b.n-a.n);
 const hit=ranked[0]?.n?ranked[0].i:null;
 let c=conversations.find(c=>c.id===input.conversation_id);
 if(!c){c={...dates,id:String(++seq),title:q,messages:[]};conversations.unshift(c)}
 const msg={...dates,status:'completed',citations:[]};
 c.messages.push({...msg,id:String(++seq),role:'user',content:q},{...msg,id:String(++seq),role:'assistant',content:hit?hit.content+' [S1]':t('Không có kết quả trong dữ liệu mẫu.','No matches in the sample library.'),citations:hit?[{marker:'S1',item_id:hit.id,title:hit.title,quote:hit.content,score:1,chunk_id:'1',item_type:hit.type}]:[]});
 return {task_id:c.id}
}
ask({question:t('Lịch họp dự án khi nào?','When is the project meeting?')});
window.previewInvoke=async(command,a={})=>{
 const {query,input,id,patch}=a,item=items.find(i=>i.id===id);
 switch(command){
 case 'settings_get':return settings;
 case 'settings_update':
  Object.assign(settings.values,patch);
  if(patch && 'ui.language' in patch && parent!==window)
   parent.postMessage({pmLanguage:patch['ui.language'] || 'system'},'*');
  return settings;
 case 'network_get_status':return {offline_mode:true,allowed_domains:[]};
 case 'app_get_diagnostics':return {items_count:find().length,trash_count:items.length-find().length,db_integrity_ok:true,version:'0.1.0'};
 case 'storage_get_info':return {used_bytes:53267660,current_data_dir:'Demo',drives:[{name:'Demo',is_current:true,total_bytes:274e9,available_bytes:28e9,used_bytes:246e9}]};
 case 'license_get_status':return null;
 case 'library_list_items':return {items:find(query).slice(0,query.limit||100),total:find(query).length,has_more:false};
 case 'library_get_item':return structuredClone(item);
 case 'capture_create_item':{
 const row=make(input.title||input.source_url||input.text?.slice(0,50)||'Note',input.type,input.text||input.source_url||'');
 row.source_url=input.source_url;items.unshift(row);return {...dates,item_id:row.id,status:'ready'}}
 case 'library_update_item':{
 for(const key of ['title','description','content','ai_disabled'])if(patch[key]!=null)item[key]=patch[key];
 if(patch.tags)item.tags=patch.tags.map(name=>({id:name,name}));
 if(patch.collection_ids)item.collections=collections.filter(c=>patch.collection_ids.includes(c.id));
 return item}
 case 'library_trash_item':case 'library_restore_item':items.filter(i=>a.ids.includes(i.id)).forEach(i=>{i.status=command.includes('trash')?'trashed':'ready';i.trashed_at=i.status==='trashed'?new Date().toISOString():undefined});return;
 case 'library_delete_item':items=items.filter(i=>!a.ids.includes(i.id));return;
 case 'collection_list':return collections;
 case 'collection_create':{const row={...a,id:String(++seq),ai_disabled:false};collections.push(row);return row}
 case 'collection_update':return Object.assign(collections.find(c=>c.id===id),a);
 case 'collection_delete':{const idx=collections.findIndex(c=>c.id===id);if(idx>=0)collections.splice(idx,1);items.forEach(i=>i.collections=i.collections.filter(c=>c.id!==id));return}
 case 'collection_add_items':case 'collection_remove_items':for(const i of items.filter(i=>a.itemIds.includes(i.id))){i.collections=i.collections.filter(c=>c.id!==a.collectionId);if(command.includes('add'))i.collections.push(collections.find(c=>c.id===a.collectionId))}return;
 case 'search_query':{const rows=find(query);return {items:rows.map(i=>({...i,item_id:i.id,item_type:i.type,snippet:i.content,score:1})),total:rows.length,search_mode:'keyword'}}
 case 'ask_query':return ask(input);
 case 'ask_list_conversations':return [...conversations];
 case 'ask_get_conversation':return structuredClone(conversations.find(c=>c.id===id));
 case 'ask_delete_conversation':conversations.splice(conversations.findIndex(c=>c.id===id),1);return;
 case 'ai_get_status':return {enabled:true,ask_enabled:true,hardware_profile:'performance',loaded_llm_id:'demo'};
 case 'model_list':return [{id:'demo',name:'Qwen2.5-VL 3B Instruct · Demo',version:'1.0',capability:'llm',format:'MLX',runtime_id:'mlx',status:'ready',is_default:true}];
 case 'job_list':return items.map((i,k)=>({...dates,id:i.id,item_id:i.id,job_type:['thumbnail','summarize','index'][k%3],priority:10,attempts:1,max_attempts:3,status:'completed'}));
 case 'tag_list':return items.flatMap(i=>i.tags);
 case 'cloud_provider_list':case 'cloud_storage_list':return [];
 default:throw Error(t('Thao tác này chỉ có trong ứng dụng desktop.','This action requires the desktop app.'));
 }
};
})();

// Landing shortcuts use the same controls as the desktop shell.
const readyObserver=new MutationObserver(()=>{
 if(!document.querySelector('nav a[href="#/library"]') || !document.querySelector('main button'))return;
 readyObserver.disconnect();
 parent.postMessage({pmReady:true},'*');
});
readyObserver.observe(document.body,{childList:true,subtree:true});
window.addEventListener('message',event=>{
 if(event.source!==parent)return;
 const route=event.data?.feature;
 if(!['capture','library','collections','search','ask','models','inbox','trash','settings'].includes(route))return;
 const target=route==='capture'
   ? [...document.querySelectorAll('main button')].find(b=>['Lưu nhanh','Quick Capture'].includes(b.innerText.trim()))
   : document.querySelector('nav a[href="#/'+route+'"]');
 if(!target)return;
 document.querySelector('.ant-modal-close')?.click();
 target.click();
 parent.postMessage({opened:route},'*');
});

