
// main JS for Yumiwoo - sidebar, cart, favorites, toast, search handling
document.addEventListener('DOMContentLoaded', ()=> {
  const sidebarTab = document.getElementById('sidebarTab');
  const sidebar = document.getElementById('sidebar');
  const toastEl = document.getElementById('toast');
  const cartCountEl = document.getElementById('cartCount');

  // Toggle sidebar
  if(sidebarTab && sidebar){
    sidebarTab.addEventListener('click', ()=> {
      sidebar.classList.toggle('active');
      sidebarTab.setAttribute('aria-expanded', sidebar.classList.contains('active'));
    });
    // close if click outside
    document.addEventListener('click', (e)=>{
      if(sidebar.classList.contains('active')){
        const rect = sidebar.getBoundingClientRect();
        if(e.clientX > rect.right + 20 && !e.target.closest('.sidebar-tab')){
          sidebar.classList.remove('active');
          sidebarTab.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  // Toast helper
  function showToast(message){
    if(!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(()=> toastEl.classList.remove('show'), 2200);
  }

  // Cart behavior using localStorage
  function getCart(){ return JSON.parse(localStorage.getItem('yumi_cart') || '[]'); }
  function saveCart(c){ localStorage.setItem('yumi_cart', JSON.stringify(c)); updateCartCount(); }
  function updateCartCount(){
    const n = getCart().reduce((s,i)=> s + (i.qty||1), 0);
    if(cartCountEl) cartCountEl.textContent = n;
  }
  updateCartCount();

  // Add to cart from buttons data-product
  document.querySelectorAll('[data-add-cart]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const pid = btn.getAttribute('data-id') || 'p0';
      const name = btn.getAttribute('data-name') || 'Producto';
      const price = parseFloat(btn.getAttribute('data-price') || '0');
      const cart = getCart();
      const found = cart.find(x=> x.id === pid);
      if(found) found.qty = (found.qty||1) + 1;
      else cart.push({id:pid, name, price, qty:1});
      saveCart(cart);
      showToast(`${name} agregado al carrito 🧶`);
    });
  });

  // Favorites (localStorage)
  function getFavs(){ return JSON.parse(localStorage.getItem('yumi_favs') || '[]'); }
  document.querySelectorAll('[data-fav]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const pid = btn.getAttribute('data-id');
      let favs = getFavs();
      if(favs.includes(pid)) {
        favs = favs.filter(x=> x!==pid);
        btn.classList.remove('fav-active');
      } else {
        favs.push(pid);
        btn.classList.add('fav-active');
      }
      localStorage.setItem('yumi_favs', JSON.stringify(favs));
    });
  });

  // Thumbs change main image if exists
  document.querySelectorAll('.thumb').forEach(t=>{
    t.addEventListener('click', ()=>{
      const img = t.querySelector('img');
      const main = document.querySelector('.main-image');
      if(img && main) main.src = img.src;
    });
  });

  // Simple search: let the form submit (GET) works; but add basic prevention if empty
  const searchForm = document.getElementById('searchForm');
  if(searchForm){
    searchForm.addEventListener('submit', (e)=>{
      const q = searchForm.querySelector('input[name="q"]').value.trim();
      if(!q) { e.preventDefault(); showToast('Escribe algo para buscar 🔎'); }
    });
  }
});
