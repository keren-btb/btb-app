// BtB staff PIN check v1.0.1 (21 Dec 2026: also hands back the typed PIN, so POS can pass it to the server for receipt and voucher emails; it is never saved)
// v1.0.0 (20 Dec 2026) — "Who is doing this?" Staff tap their name, then type their own 4-number
// PIN (set in Staff Portal › My profile). The database checks the PIN (check_staff_pin), the same check the POS uses
// for money off. Used by the cash-up on the front desk screen and in Task Hub (Keren, 20 Dec 2026: cash-up needs the
// staff PIN so we know for sure who did it).
// btbAskStaffPin(title, {exclude:['Front desk']}) → Promise of {id,name} when the PIN is right, or null if they cancel.
// Needs the page's SB_URL and H() (each BtB page has them).
(function(){
  var css=''+
  '.bsp-wrap{display:none;position:fixed;inset:0;z-index:9000;background:rgba(10,6,24,.75);align-items:center;justify-content:center;padding:20px}'+
  '.bsp-wrap.open{display:flex}'+
  '.bsp-box{width:100%;max-width:520px;max-height:calc(100vh - 40px);overflow-y:auto;background:#1a1035;color:#f5f3ff;border:1px solid rgba(167,139,250,.35);border-radius:24px;padding:18px 20px 20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;text-align:left}'+
  '.bsp-box button{font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}'+
  '.bsp-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}'+
  '.bsp-title{font-size:22px;font-weight:800}'+
  '.bsp-x{width:44px;height:44px;border-radius:50%;border:none;background:#2a1c56;color:#f5f3ff;font-size:26px;line-height:1}'+
  '.bsp-sub{font-size:17px;color:#e9e5fb;margin:4px 0 12px}'+
  '.bsp-names{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}'+
  '.bsp-name{min-height:58px;border-radius:14px;border:2px solid #a78bfa;background:#2a1c56;color:#f5f3ff;font-size:18px;font-weight:700;padding:6px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center}'+
  '.bsp-name small{font-size:12px;font-weight:600;color:#fcd34d;margin-top:2px}'+
  '.bsp-name.nopin{border-style:dashed;border-color:#6d5ba8}'+
  '.bsp-dots{display:flex;justify-content:center;gap:16px;margin:8px 0 14px}'+
  '.bsp-dot{width:20px;height:20px;border-radius:50%;border:2px solid #a78bfa}'+
  '.bsp-dot.on{background:#a78bfa}'+
  '.bsp-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:360px;margin:0 auto}'+
  '.bsp-keys button{height:64px;border-radius:16px;border:none;background:#2a1c56;color:#f5f3ff;font-size:26px;font-weight:700}'+
  '.bsp-keys button:disabled{opacity:.4}'+
  '.bsp-msg{color:#fca5a5;font-size:16px;font-weight:600;margin:10px 0;text-align:center}'+
  '.bsp-back{display:block;width:100%;margin-top:14px;min-height:50px;border-radius:14px;border:2px solid rgba(167,139,250,.5);background:transparent;color:#f5f3ff;font-size:17px;font-weight:700}';
  var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);

  var S=null;
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
  function wrap(){
    var w=document.getElementById('bspWrap');
    if(!w){w=document.createElement('div');w.id='bspWrap';w.className='bsp-wrap';w.innerHTML='<div class="bsp-box" id="bspBox" role="dialog" aria-modal="true"></div>';
      w.addEventListener('click',function(e){if(e.target===w)close()});document.body.appendChild(w)}
    return w;
  }
  function close(){if(!S||S.busy)return;var s=S;S=null;wrap().classList.remove('open');s.resolve(null)}
  async function load(){
    try{
      var r=await fetch(SB_URL+'/rest/v1/rpc/staff_pin_list',{method:'POST',headers:H(),body:'{}'});
      if(!r.ok)throw new Error((await r.text())||('Error '+r.status));
      var rows=await r.json();if(!S)return;
      var ex=(S.exclude||[]).map(function(n){return String(n).toLowerCase()});
      S.list=(rows||[]).filter(function(p){return ex.indexOf(String(p.name||'').toLowerCase())<0})
        .sort(function(a,b){return String(a.name||'').localeCompare(String(b.name||''))});
    }catch(e){console.error(e);if(S)S.err='Could not load the staff list. Check the internet and try again.'}
    render();
  }
  function pick(id){
    if(!S||!S.list)return;var p=S.list.find(function(x){return x.id===id});if(!p)return;S.msg='';
    if(!p.has_pin){S.msg=p.name+' has no PIN yet. They can set one in Staff Portal › My profile.';render();return}
    S.pick=p;S.pin='';render();
  }
  function key(k){
    if(!S||!S.pick||S.busy)return;
    if(k==='⌫')S.pin=S.pin.slice(0,-1);else if(S.pin.length<4)S.pin+=k;
    S.msg='';render();if(S.pin.length===4)check();
  }
  async function check(){
    var s=S;if(!s||!s.pick)return;s.busy=true;render();var res=null;
    try{
      var r=await fetch(SB_URL+'/rest/v1/rpc/check_staff_pin',{method:'POST',headers:H(),body:JSON.stringify({p_staff_id:s.pick.id,p_pin:s.pin})});
      if(!r.ok)throw new Error((await r.text())||('Error '+r.status));res=await r.json();
    }catch(e){console.error(e);res={ok:false,msg:'Could not check the PIN. Check the internet and try again.'}}
    if(S!==s)return;s.busy=false;
    if(res&&res.ok){S=null;wrap().classList.remove('open');s.resolve({id:s.pick.id,name:res.name||s.pick.name,pin:s.pin});return}
    s.pin='';s.msg=(res&&res.msg)||'Wrong PIN.';render();
  }
  function render(){
    var b=document.getElementById('bspBox');if(!b||!S)return;
    var head='<div class="bsp-head"><div class="bsp-title">'+esc(S.title)+'</div><button class="bsp-x" data-a="x" aria-label="Close">×</button></div>';
    var msg=S.msg?'<div class="bsp-msg">'+esc(S.msg)+'</div>':'';
    if(!S.pick){
      var body;
      if(S.err)body='<div class="bsp-msg">'+esc(S.err)+'</div><button class="bsp-back" data-a="retry">Try again</button>';
      else if(!S.list)body='<div class="bsp-sub">Loading the staff list…</div>';
      else if(!S.list.length)body='<div class="bsp-sub">No staff found.</div>';
      else body='<div class="bsp-sub">Tap your name.</div><div class="bsp-names">'+S.list.map(function(p){return'<button class="bsp-name'+(p.has_pin?'':' nopin')+'" data-a="pick" data-id="'+esc(p.id)+'">'+esc(p.name||'')+(p.has_pin?'':'<small>No PIN yet</small>')+'</button>'}).join('')+'</div>';
      b.innerHTML=head+body+msg+'<button class="bsp-back" data-a="x">Cancel</button>';
    }else{
      var dots=[0,1,2,3].map(function(i){return'<span class="bsp-dot'+(i<S.pin.length?' on':'')+'"></span>'}).join('');
      b.innerHTML=head+'<div class="bsp-sub">'+esc(S.pick.name)+', type your PIN.</div><div class="bsp-dots">'+dots+'</div>'+(S.busy?'<div class="bsp-sub" style="text-align:center">Checking…</div>':'')+msg+
        '<div class="bsp-keys">'+['1','2','3','4','5','6','7','8','9','','0','⌫'].map(function(k){return k===''?'<span></span>':'<button data-a="key" data-k="'+k+'" '+(S.busy?'disabled':'')+' aria-label="'+(k==='⌫'?'Delete':k)+'">'+k+'</button>'}).join('')+'</div>'+
        '<button class="bsp-back" data-a="back">Not '+esc(S.pick.name)+'? Pick another name</button>';
    }
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#bspBox [data-a]');if(!t||!S)return;
    var a=t.getAttribute('data-a');
    if(a==='x')close();else if(a==='retry'){S.err='';render();load()}else if(a==='pick')pick(t.getAttribute('data-id'));
    else if(a==='key')key(t.getAttribute('data-k'));else if(a==='back'&&!S.busy){S.pick=null;S.pin='';S.msg='';render()}
  });
  window.btbAskStaffPin=function(title,opts){
    return new Promise(function(resolve){
      if(S)S.resolve(null);
      S={title:title||'Who is doing this?',resolve:resolve,list:null,err:'',pick:null,pin:'',busy:false,msg:'',exclude:(opts&&opts.exclude)||[]};
      wrap().classList.add('open');render();load();
    });
  };
})();
