(() => {
  const cfg=window.SWIRLD_SUPABASE;
  const sb=window.supabase?.createClient(cfg.url,cfg.publishableKey);
  if(!sb){document.getElementById('products').textContent='The shop could not connect. Please refresh in a moment.';return;}
  const $=s=>document.querySelector(s), money=n=>'R'+Number(n||0).toFixed(2), escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let user=null,products=[],categories=[],category='All',cart=[];try{const saved=JSON.parse(localStorage.getItem('swirld-cart')||'[]');cart=Array.isArray(saved)?saved.filter(x=>x&&x.product_id&&Number(x.qty)>0&&Number(x.price)>=0):[]}catch(_){cart=[]}
  const toast=msg=>{const t=$('#toast');t.textContent=msg;t.style.display='block';setTimeout(()=>t.style.display='none',3000)};
  const modal=(id,show=true)=>document.getElementById(id).classList.toggle('show',show);
  document.addEventListener('click',e=>{const c=e.target.closest('[data-close]');if(c)modal(c.dataset.close,false);if(e.target.classList.contains('modal'))e.target.classList.remove('show')});
  function saveCart(){try{localStorage.setItem('swirld-cart',JSON.stringify(cart))}catch(err){console.error('Cart storage unavailable',err)}const button=$('#cartBtn');if(button)button.textContent='Bag ('+cart.reduce((s,x)=>s+Number(x.qty||0),0)+')'}
  function showAuth(mode='login'){modal('authModal');const signup=mode==='signup';$('#authTitle').textContent=signup?'Create your account':'Welcome back';$('#authBody').innerHTML=`
    ${signup?'<div class="field"><label>FULL NAME</label><input id="authName" autocomplete="name" placeholder="Your full name"></div><div class="field"><label>PHONE NUMBER</label><input id="authPhone" autocomplete="tel" placeholder="e.g. 072 000 0000"></div>':''}
    <div class="field"><label>EMAIL ADDRESS</label><input id="authEmail" type="email" autocomplete="email" placeholder="you@example.com"></div>
    <div class="field"><label>PASSWORD</label><input id="authPassword" type="password" autocomplete="${signup?'new-password':'current-password'}" placeholder="At least 6 characters"></div>
    <button class="btn" style="width:100%;margin-top:8px" id="authSubmit">${signup?'Create account':'Sign in'}</button>
    <button class="switch" id="resendConfirm" style="display:none">Resend confirmation email</button><button class="switch" id="authSwitch">${signup?'Already have an account? Sign in':'New here? Create an account'}</button><p class="muted">Your details are protected. You can update your profile and view your orders after signing in.</p>`;
    $('#authSubmit').onclick=async()=>{const email=$('#authEmail').value.trim(),password=$('#authPassword').value;if(!email||password.length<6){toast('Enter a valid email and password (6+ characters).');return;}const b=$('#authSubmit');b.disabled=true;b.textContent='Please wait…';try{if(signup){const full_name=$('#authName').value.trim(),phone=$('#authPhone').value.trim();if(full_name.length<2||phone.length<8)throw Error('Enter your full name and a valid phone number.');const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name,phone},emailRedirectTo:'https://randerees-x-swirld.vercel.app/store.html'}});if(error)throw error;if(data.session){user=data.user;modal('authModal',false);await afterLogin();toast('Account created. Welcome!')}else{toast('Account created. Check your email to confirm, then sign in.');showAuth('login')}}else{const {data,error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;modal('authModal',false);await afterLogin();toast('You are signed in.')}}catch(err){if(!signup&&err.code==='email_not_confirmed'){$('#resendConfirm').style.display='block';toast('Please confirm your email first. You can resend the link below.')}else toast(err.message||'Unable to authenticate.')}finally{b.disabled=false;b.textContent=signup?'Create account':'Sign in'}};
    $('#resendConfirm').onclick=async()=>{const email=$('#authEmail').value.trim();if(!email){toast('Enter your email address first.');return;}const rb=$('#resendConfirm');rb.disabled=true;try{const {error}=await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:'https://randerees-x-swirld.vercel.app/store.html'}});if(error)throw error;toast('A new confirmation link has been sent. Check your inbox and spam folder.')}catch(err){toast(err.message||'Could not resend confirmation email.')}finally{rb.disabled=false}};$('#authSwitch').onclick=()=>showAuth(signup?'login':'signup');
  }
  async function afterLogin(){user=(await sb.auth.getUser()).data.user;syncAuthUI();await loadAccountData()}
  function syncAuthUI(){const signedIn=!!user;$('#accountBtn').textContent=signedIn?'My account':'Sign in';$('#createBtn').hidden=signedIn;}
  async function loadData(){try{const [c,p,s]=await Promise.all([sb.from('categories').select('id,name,sort_order').eq('active',true).order('sort_order'),sb.from('products').select('id,category_id,name,description,price,emoji,image_url,sold_out,sort_order,options,categories(name)').eq('active',true).order('sort_order'),sb.from('site_settings').select('key,value').in('key',['announcement','storefront'])]);if(c.error)throw c.error;if(p.error)throw p.error;categories=c.data||[];products=p.data||[];const settings=Object.fromEntries((s.data||[]).map(x=>[x.key,x.value]));if(settings.announcement&&String(settings.announcement).trim()&&settings.announcement!=='""'){$('#announcement').textContent=String(settings.announcement).replace(/^"|"$/g,'');$('#announcement').hidden=false;}const storefront=settings.storefront||{};if(storefront.hero_image_url)$('#heroPhoto').src=storefront.hero_image_url;renderFilters();renderProducts();}catch(err){console.error(err);$('#products').innerHTML='<p class="muted">We could not load the menu just now. Please refresh the page.</p>'}}
  function renderFilters(){const names=['All',...categories.map(c=>c.name)];$('#filters').innerHTML=names.map(n=>'<button class="filter '+(category===n?'active':'')+'" data-category="'+escapeHtml(n)+'">'+escapeHtml(n)+'</button>').join('');$('#filters').onclick=e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;renderFilters();renderProducts()}}
  function renderProducts(){const rows=products.filter(p=>category==='All'||p.categories?.name===category);$('#products').innerHTML=rows.length?rows.map(p=>`<article class="product"><div class="visual">${p.image_url?'<img src="'+escapeHtml(p.image_url)+'" alt="'+escapeHtml(p.name)+'">':'<div class="product-placeholder" aria-label="Product image unavailable"></div>'}</div><div class="product-body"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p><div class="bottom"><span class="price">${money(p.price)}</span>${p.sold_out?'<span class="sold">Sold out</span>':'<button class="btn" data-add="${p.id}" data-name="${escapeHtml(p.name)}" data-price="${Number(p.price)}">Add to bag +</button>'}</div></div></article>`).join(''):'<p class="muted">No products in this category yet.</p>'}
  // Add directly from the rendered product card. This avoids a second database lookup
  // between displaying a live product and adding it to the customer's bag.
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-add]');
    if(!b)return;
    e.preventDefault();
    e.stopPropagation();
    if(b.dataset.busy==='1')return;
    b.dataset.busy='1';
    try{
      const id=String(b.dataset.add||'').trim();
      let p=products.find(x=>String(x.id).trim()===id);
      if(!p){
        const price=Number(b.dataset.price);
        const name=b.dataset.name;
        if(!id||!name||!Number.isFinite(price))throw Error('This menu item could not be read. Please reload the menu.');
        p={id,name,price,options:[]};
      }
      if(p.sold_out){toast('This item is currently sold out.');return;}
      const chosen=[];
      for(const o of (Array.isArray(p.options)?p.options:[])){
        const choices=Array.isArray(o.choices)?o.choices:[];
        if(!choices.length)continue;
        const v=window.prompt('Choose '+o.name+': '+choices.join(', '),choices[0]);
        if(v===null)return;
        if(!choices.includes(v.trim())){toast('Please choose one of the listed options.');return;}
        chosen.push({name:o.name,value:v.trim()});
      }
      const key=String(p.id)+'|'+JSON.stringify(chosen);
      const item=cart.find(x=>x.key===key);
      if(item)item.qty=Number(item.qty||0)+1;
      else cart.push({key,product_id:p.id,name:p.name,price:Number(p.price),qty:1,options:chosen});
      saveCart();
      toast(p.name+' added to your bag.');
      const original=b.textContent;
      b.textContent='Added to bag';
      b.disabled=true;
      setTimeout(()=>{if(b.isConnected){b.textContent=original;b.disabled=false;}},900);
    }catch(err){
      console.error('Add to bag failed',err);
      toast(err.message||'Could not add this item. Please try again.');
    }finally{
      b.dataset.busy='0';
      if(b.isConnected)b.disabled=false;
    }
  },true);
  function renderCart(){const el=$('#cartBody');if(!cart.length){el.innerHTML='<p class="muted">Your bag is empty. Pick something delicious from the menu.</p>';return;}el.innerHTML=cart.map((x,i)=>'<div class="row"><div><strong>'+escapeHtml(x.name)+'</strong><span class="muted">'+escapeHtml(x.options.map(o=>o.name+': '+o.value).join(' · '))+'</span><span class="muted">'+money(x.price)+' each</span></div><div class="qty"><button data-dec="'+i+'">−</button>'+x.qty+'<button data-inc="'+i+'">+</button></div><strong>'+money(x.price*x.qty)+'</strong></div>').join('')+'<div class="total"><span>Subtotal</span><span>'+money(cart.reduce((s,x)=>s+x.price*x.qty,0))+'</span></div><div class="field"><label>NAME FOR THE ORDER</label><input id="orderName" value="'+escapeHtml(user?.user_metadata?.full_name||'')+'" placeholder="Your name"></div><div class="field"><label>CONTACT NUMBER</label><input id="orderPhone" value="'+escapeHtml(user?.user_metadata?.phone||'')+'" placeholder="Your phone number"></div><div class="field"><label>ORDER TYPE</label><select id="fulfil"><option value="collection">Collection</option><option value="delivery">Delivery (fee confirmed on WhatsApp)</option></select></div><div class="field" id="addressField" hidden><label>DELIVERY ADDRESS</label><textarea id="deliveryAddress" placeholder="Full delivery address"></textarea></div><div class="field"><label>ORDER NOTES</label><textarea id="orderNote" placeholder="Anything else we should know?"></textarea></div><button class="btn" style="width:100%" id="placeOrder">Place order</button><p class="muted">You must be signed in. The shop confirms delivery fees and payment arrangements after receiving your order.</p>';
    $('#fulfil').onchange=()=>$('#addressField').hidden=$('#fulfil').value!=='delivery';
  }
  $('#cartBody').onclick=e=>{const d=e.target.closest('[data-dec]'),i=e.target.closest('[data-inc]');if(d){const n=+d.dataset.dec;cart[n].qty--;if(cart[n].qty<1)cart.splice(n,1);saveCart();renderCart()}if(i){cart[+i.dataset.inc].qty++;saveCart();renderCart()}if(e.target.id==='placeOrder')placeOrder(e.target)};
  async function placeOrder(button){if(!user){modal('cartModal',false);showAuth('login');toast('Sign in to complete your order.');return;}const name=$('#orderName').value.trim(),phone=$('#orderPhone').value.trim(),fulfil=$('#fulfil').value,address=$('#deliveryAddress')?.value.trim()||'';if(name.length<2||phone.length<8||(fulfil==='delivery'&&address.length<8)){toast('Please complete your name, phone and delivery address.');return;}button.disabled=true;button.textContent='Submitting order…';try{const payload=cart.map(x=>({product_id:x.product_id,quantity:x.qty,options:x.options}));const {data,error}=await sb.rpc('place_shop_order',{p_customer_name:name,p_customer_phone:phone,p_fulfillment:fulfil,p_delivery_address:address,p_customer_note:$('#orderNote').value.trim(),p_items:payload});if(error)throw error;await sb.from('profiles').update({full_name:name,phone}).eq('id',user.id);cart=[];saveCart();modal('cartModal',false);toast('Order received! Reference: '+String(data).slice(0,8).toUpperCase());await openAccount('orders');}catch(err){toast(err.message||'Could not place your order.');}finally{button.disabled=false;button.textContent='Place order'}}
  $('#accountBtn').onclick=()=>user?openAccount():showAuth('login');$('#createBtn').onclick=()=>showAuth('signup');$('#cartBtn').onclick=()=>{renderCart();modal('cartModal')};
  async function openAccount(tab='profile'){if(!user){showAuth('login');return;}modal('accountModal');$('#accountBody').innerHTML='<p class="muted">Loading your account…</p>';const {data:profile}=await sb.from('profiles').select('full_name,phone').eq('id',user.id).maybeSingle();const p=profile||{full_name:user.user_metadata?.full_name||'',phone:user.user_metadata?.phone||''};$('#accountBody').innerHTML='<div class="tabs"><button data-tab="profile" class="'+(tab==='profile'?'active':'')+'">Profile</button><button data-tab="orders" class="'+(tab==='orders'?'active':'')+'">My orders</button></div><div id="accountPanel"></div><button class="btn light" id="signOut" style="margin-top:18px">Sign out</button>';$('#accountBody').onclick=e=>{const t=e.target.closest('[data-tab]');if(t)openAccount(t.dataset.tab);if(e.target.id==='signOut')sb.auth.signOut().then(()=>{user=null;syncAuthUI();modal('accountModal',false);toast('Signed out.')})};const panel=$('#accountPanel');if(tab==='profile'){panel.innerHTML='<div class="field"><label>FULL NAME</label><input id="profileName" value="'+escapeHtml(p.full_name)+'"></div><div class="field"><label>EMAIL</label><input disabled value="'+escapeHtml(user.email)+'"></div><div class="field"><label>PHONE NUMBER</label><input id="profilePhone" value="'+escapeHtml(p.phone)+'"></div><button class="btn" id="saveProfile">Save profile</button>';$('#saveProfile').onclick=async()=>{const {error}=await sb.from('profiles').upsert({id:user.id,full_name:$('#profileName').value.trim(),phone:$('#profilePhone').value.trim()});if(error)toast(error.message);else toast('Profile updated.')};}else{const {data:orders,error}=await sb.from('orders').select('id,status,payment_status,total,fulfillment,created_at,order_items(product_name,quantity,options,line_total)').eq('user_id',user.id).order('created_at',{ascending:false});if(error){panel.textContent=error.message;return;}panel.innerHTML=orders?.length?orders.map(o=>'<div class="row" style="display:block"><div style="display:flex;justify-content:space-between;gap:10px"><strong>Order #'+o.id.slice(0,8).toUpperCase()+'</strong><strong>'+money(o.total)+'</strong></div><p class="muted">'+new Date(o.created_at).toLocaleString()+' · '+o.fulfillment+' · '+o.status.replaceAll('_',' ')+'</p><p class="muted">'+o.order_items.map(i=>i.quantity+' × '+escapeHtml(i.product_name)).join('<br>')+'</p>'+(['pending','confirmed'].includes(o.status)?'<button class="btn light" data-cancel="'+o.id+'">Cancel order</button>':'')+'</div>').join(''):'<p class="muted">No orders yet. Your future orders will appear here.</p>';panel.onclick=async e=>{const b=e.target.closest('[data-cancel]');if(!b)return;if(!confirm('Cancel this order?'))return;const {data,error}=await sb.rpc('cancel_shop_order',{p_order_id:b.dataset.cancel});if(error)toast(error.message);else if(data){toast('Order cancelled.');openAccount('orders')}else toast('This order can no longer be cancelled.');};}}
  async function loadAccountData(){const {data}=await sb.auth.getUser();user=data.user||null;syncAuthUI()}
  sb.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;syncAuthUI()});
  $('#year').textContent=new Date().getFullYear();saveCart();loadAccountData().then(syncAuthUI);loadData();
})();