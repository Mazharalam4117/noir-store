/* NOIR store — shared logic: products, cart, drawer, page builders */
const PRODUCTS = [
  {id:'tee-white', name:'Essential Heavyweight Tee', cat:'Tees', color:'Optic White', price:1450, old:1800, badge:'Bestseller',
   imgs:['assets/tee-white.jpg','assets/editorial-offshoulder.jpg','assets/tee-striped.jpg'],
   desc:'A 240 GSM combed cotton tee cut boxy through the body with a double-stitched collar that keeps its shape wash after wash. The white reads crisp, not see-through, and the hem sits straight at the hip.'},
  {id:'tee-navy', name:'Essential Tee Midnight', cat:'Tees', color:'Washed Black', price:1450, old:null, badge:null,
   imgs:['assets/tee-navy.jpg','assets/tee-striped.jpg','assets/hero.jpg'],
   desc:'The same heavyweight body in a deep washed black that fades slowly instead of greying out. Cut slightly longer through the sleeve for a relaxed drape.'},
  {id:'tee-striped', name:'Breton Stripe Tee', cat:'Tees', color:'White / Black Stripe', price:1690, old:null, badge:'New',
   imgs:['assets/tee-striped.jpg','assets/tee-white.jpg','assets/look1.jpg'],
   desc:'A yarn-dyed stripe knit at 200 GSM, so the pattern never bleeds after washing. Boxy cut, ribbed crew neck, and a stripe width matched to the classic French mariniere.'},
  {id:'hoodie-charcoal', name:'Oversized Hoodie', cat:'Hoodies & Knits', color:'Charcoal', price:3250, old:3900, badge:'Bestseller',
   imgs:['assets/sweatshirt-model.jpg','assets/hoodies-back.jpg','assets/rack-hoodies.jpg'],
   desc:'400 GSM brushed fleece with a dropped shoulder and a hood that actually holds its shape. Ribbed cuffs and hem are cut wide, so it stacks instead of bunching. Hidden kangaroo pocket.'},
  {id:'hoodie-jet', name:'Zip Hoodie Jet', cat:'Hoodies & Knits', color:'Jet Black', price:3590, old:null, badge:null,
   imgs:['assets/hoodies-back.jpg','assets/hoodie-green.jpg','assets/sweatshirt-model.jpg'],
   desc:'A full-zip in heavyweight fleece with a metal slider and split kangaroo pockets. Sized to layer over a tee without going balloon-shaped.'},
  {id:'turtleneck', name:'Ribbed Turtleneck', cat:'Hoodies & Knits', color:'Onyx', price:2250, old:null, badge:'New',
   imgs:['assets/editorial-offshoulder.jpg','assets/hero.jpg','assets/tee-navy.jpg'],
   desc:'A fine-gauge rib knit with real neck height that folds twice without collapsing. Worn under tailoring or on its own; warm without bulk.'},
  {id:'denim-set', name:'Denim Co-ord Washed', cat:'Tailoring', color:'Ecru Wash', price:5450, old:null, badge:'Limited',
   imgs:['assets/denim-model.jpg','assets/jacket-studio.jpg','assets/suit-editorial.jpg'],
   desc:'A two-piece in 12 oz washed denim: work jacket with saddle shoulders and straight jeans with a clean waistband. Tonal hardware, cut for a relaxed but deliberate silhouette.'},
  {id:'blazer', name:'Structured Wool Blazer', cat:'Tailoring', color:'Black', price:7850, old:9200, badge:null,
   imgs:['assets/blazer.jpg','assets/suit-editorial.jpg','assets/jacket-studio.jpg'],
   desc:'A half-canvassed blazer in a matte wool blend with a natural shoulder and a double vent. The lapel sits flat without pressing; the pocket flaps are set by hand.'}
];
const SIZES = ['XS','S','M','L','XL','XXL'];
const FREE_SHIP = 5000;
const fmt = n => 'Rs ' + n.toLocaleString('en-PK');

/* ---------- cart ---------- */
const Cart = {
  read(){ try{ return JSON.parse(localStorage.getItem('noir_cart')) || {}; }catch(e){ return {}; } },
  write(c){ localStorage.setItem('noir_cart', JSON.stringify(c)); this.paint(); },
  count(){ const c=this.read(); let n=0; for(const k in c) n+=c[k].qty; return n; },
  add(id, size, qty){ const c=this.read(); const key=id+'|'+size; c[key]=c[key]?Object.assign({},c[key]):{id,size,qty:0}; c[key].qty+=qty||1; this.write(c); },
  setQty(key, qty){ const c=this.read(); if(!c[key])return; c[key].qty=qty; if(c[key].qty<1) delete c[key]; this.write(c); },
  remove(key){ const c=this.read(); delete c[key]; this.write(c); },
  clear(){ this.write({}); },
  subtotal(){ const c=this.read(); let s=0; for(const k in c){ const p=PRODUCTS.find(x=>x.id===c[k].id); if(p) s+=p.price*c[k].qty; } return s; },
  lines(){ const c=this.read(); const out=[]; for(const k in c){ const p=PRODUCTS.find(x=>x.id===c[k].id); if(p) out.push({key:k, p, size:c[k].size, qty:c[k].qty}); } return out; },
  paint(){
    document.querySelectorAll('[data-cart-count]').forEach(el=>{ el.textContent=this.count(); el.style.display=this.count()?'flex':'none'; });
  }
};

/* ---------- stars ---------- */
function starsHTML(n){ return '<b>'+'★'.repeat(n)+'</b>'+'☆'.repeat(5-n); }
const RATING = { 'tee-white':[4.8,214],'tee-navy':[4.7,132],'tee-striped':[4.6,58],'hoodie-charcoal':[4.9,341],'hoodie-jet':[4.7,96],'turtleneck':[4.5,41],'denim-set':[4.8,77],'blazer':[4.9,118] };

/* ---------- product card ---------- */
function cardHTML(p){
  const r = RATING[p.id];
  return `<a class="card reveal" href="product.html?id=${p.id}">
    <div class="ph"><img src="${p.imgs[0]}" alt="${p.name} in ${p.color}" loading="lazy">
    <img class="alt" src="${p.imgs[1]}" alt="" loading="lazy">
    ${p.badge?`<span class="tag">${p.badge}</span>`:''}
    <button class="quick" data-add="${p.id}" type="button">Quick add +</button></div>
    <div class="info"><div class="name">${p.name}</div><div class="cat">${p.cat} · ${p.color}</div>
    <div class="price">${fmt(p.price)}${p.old?` <s style="color:var(--muted)">${fmt(p.old)}</s>`:''}</div>
    <div class="stars">${starsHTML(Math.round(r[0]))} <span>${r[0]} (${r[1]})</span></div></div></a>`;
}

/* ---------- drawer ---------- */
function openDrawer(){ renderDrawer(); document.getElementById('drawer').classList.add('open'); document.getElementById('scrim').classList.add('on'); document.body.style.overflow='hidden'; }
function closeDrawer(){ document.getElementById('drawer').classList.remove('open'); document.getElementById('scrim').classList.remove('on'); document.body.style.overflow=''; }
function renderDrawer(){
  const body=document.getElementById('dbody');
  const lines=Cart.lines();
  if(!lines.length){ body.innerHTML='<div class="empty">Your bag is empty.</div>'; }
  else{
    body.innerHTML=lines.map(l=>`<div class="dline"><div class="img"><img src="${l.p.imgs[0]}" alt=""></div>
      <div><div class="n">${l.p.name}</div><div class="v">${l.size} · ${l.p.color}</div>
      <div class="cart-qty"><button data-dq="${l.key}">−</button><span>${l.qty}</span><button data-iq="${l.key}">+</button></div></div>
      <div class="p">${fmt(l.p.price*l.qty)}<br><button class="x-btn" data-rm="${l.key}">remove</button></div></div>`).join('');
  }
  const s=Cart.subtotal();
  document.getElementById('dsub').textContent=fmt(s);
  document.getElementById('dnote').textContent = s>=FREE_SHIP ? 'Free shipping unlocked.' : ('Add '+(FREE_SHIP-s)+' Rs more for free shipping');
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('on'),2200); }

/* ---------- header / drawer scaffold (injected on every page) ---------- */
function shell(){
  const msgs=['Free shipping on orders over Rs 5,000','Cash on delivery nationwide','New: Winter Drop 2026 is live'];
  document.getElementById('announce').innerHTML=msgs.map((m,i)=>`<span class="msg ${i===0?'on':''}">${m}</span>`).join('');
  let mi=0; setInterval(()=>{ const ms=document.querySelectorAll('#announce .msg'); ms[mi].classList.remove('on'); mi=(mi+1)%ms.length; ms[mi].classList.add('on'); },4000);
  const here=location.pathname.split('/').pop()||'index.html';
  const nav=[['index.html','Home'],['shop.html','Shop'],['about.html','About'],['contact.html','Contact']];
  document.getElementById('nlinks').innerHTML=nav.map(n=>`<a href="${n[0]}" class="${here===n[0]?'active':''}">${n[1]}</a>`).join('');
  document.getElementById('mlink').innerHTML=nav.map(n=>`<a href="${n[0]}">${n[1]}</a>`).join('');
}

/* ---------- global listeners ---------- */
function wire(){
  const burger=document.getElementById('burger'), overlay=document.getElementById('menu');
  burger.addEventListener('click',()=>{ overlay.classList.add('open'); document.body.style.overflow='hidden'; });
  document.getElementById('mclose').addEventListener('click',()=>{ overlay.classList.remove('open'); document.body.style.overflow=''; });
  overlay.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{ overlay.classList.remove('open'); document.body.style.overflow=''; }));
  document.getElementById('cartbtn').addEventListener('click',openDrawer);
  document.getElementById('dclose').addEventListener('click',closeDrawer);
  document.getElementById('scrim').addEventListener('click',closeDrawer);
  document.getElementById('gocheckout').addEventListener('click',()=>{ if(Cart.count()) location.href='cart.html'; });
  document.addEventListener('click',e=>{
    const q=e.target.closest('[data-add]');
    if(q){ const p=PRODUCTS.find(x=>x.id===q.dataset.add); Cart.add(p.id,'M',1); toast(p.name+' (M) added to bag'); openDrawer(); return; }
    const iq=e.target.closest('[data-iq]'); if(iq){ const c=Cart.read(); Cart.setQty(iq.dataset.iq,c[iq.dataset.iq].qty+1); return; }
    const dq=e.target.closest('[data-dq]'); if(dq){ const c=Cart.read(); Cart.setQty(dq.dataset.dq,c[dq.dataset.dq].qty-1); return; }
    const rm=e.target.closest('[data-rm]'); if(rm){ Cart.remove(rm.dataset.rm); renderDrawer(); return; }
  });
  window.addEventListener('storage',()=>Cart.paint());
  Cart.paint();
  const io=new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target);} }),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  setTimeout(()=>document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in')),900);
}

document.addEventListener('DOMContentLoaded',()=>{ shell(); wire(); });
