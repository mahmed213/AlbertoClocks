function updateClock() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  document.getElementById("hour").style.transform =
    `translateX(-50%) rotate(${(hours % 12) * 30 + minutes * 0.5}deg)`;

  document.getElementById("minute").style.transform =
    `translateX(-50%) rotate(${minutes * 6}deg)`;

  document.getElementById("second").style.transform =
    `translateX(-50%) rotate(${seconds * 6}deg)`;

  document.getElementById("digital-time").textContent =
    now.toLocaleTimeString();

  document.getElementById("clock-date").textContent =
    now.toDateString();
}
setInterval(updateClock, 1000);
updateClock();

const models = [
{
 name:"Orbit One",
 price:"PKR 89,000",
 desc:"A sculptural interpretation of time. Deep midnight surfaces, architectural proportions and a precise orange accent make this the signature of the Time Lab.",
 face:"radial-gradient(circle at 35% 25%,#354e68,#111c2c 65%)",
 strap:"repeating-linear-gradient(90deg,#b5a18a 0 3px,#d4c2a9 4px 7px)",
 accent:"#ff7046"
},
{
 name:"Solar Form",
 price:"PKR 105,000",
 desc:"A warmer expression of modern design. Bronze-inspired surfaces meet a bold dial, creating a timepiece with a distinctive personality.",
 face:"radial-gradient(circle at 35% 25%,#a77b48,#39251c 65%)",
 strap:"repeating-linear-gradient(90deg,#815637 0 3px,#bd8c5a 4px 7px)",
 accent:"#f4c27a"
},
{
 name:"Nocturne X",
 price:"PKR 119,000",
 desc:"A study in contrast. Dark materials, subtle highlights and a minimal face create a confident and quietly dramatic presence.",
 face:"radial-gradient(circle at 35% 25%,#48515b,#080b10 65%)",
 strap:"repeating-linear-gradient(90deg,#202630 0 3px,#59616c 4px 7px)",
 accent:"#a9c7dc"
}
];

let selected = 0;
let bag = [];

/* CHANGE WATCH MODEL */
function changeModel(index,button) {
 selected = index;
 const m = models[index];

 document.getElementById('productName').textContent = m.name;
 document.getElementById('productPrice').textContent = m.price;
 document.getElementById('productDescription').textContent = m.desc;
 document.getElementById('productFace').style.background = m.face;

 document.querySelectorAll('#showcaseWatch .strap').forEach(s => {
  s.style.background = m.strap;
 });

 document.getElementById('productFace').style.borderColor = m.accent;

 document.querySelectorAll('.variant').forEach(b => {
  b.classList.remove('active');
 });

 button.classList.add('active');
}

/* NOTIFICATION */
let noticeTimer;
function message(text) {
 const n = document.getElementById('notice');
 n.textContent = text;
 n.classList.add('show');

 clearTimeout(noticeTimer);
 noticeTimer = setTimeout(() => {
  n.classList.remove('show');
 },2400);
}

/* SHOPPING CART SYSTEM */
function addCartProduct(product) {
 const existing = bag.find(item => item.name === product.name);

 if (existing) {
  existing.quantity += 1;
 } else {
  bag.push({...product, quantity:1});
 }

 updateCart();
 message(product.name + ' added to your bag.');
 openCart();
}

/* ADD SHOWCASE WATCH */
function addToBag() {
 const m = models[selected];

 addCartProduct({
  name:m.name,
  price:m.price,
  image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
 });
}

/* ADD GALLERY WATCH */
function addGalleryToBag(button) {
 const card = button.closest('.gallery-card');
 if (!card) return;

 const name = card.querySelector('.gallery-info h2').textContent.trim();
 const price = card.querySelector('.gallery-price').textContent.trim();
 const image = card.querySelector('img')?.src || '';

 addCartProduct({name,price,image});
}

/* ADD WALL CLOCK */
function addWallClock(button) {
 const card = button.closest('.wallclock-card');
 if (!card) return;

 const name = card.querySelector('h3').textContent.trim();
 const price = card.querySelector('p').textContent.trim();
 const image = card.querySelector('img')?.src || '';

 addCartProduct({name,price,image});
}

/* BUY NOW: add this clock to the bag and go straight to checkout */
function buyWallClock(button) {
 addWallClock(button);
 closeCart();
 checkoutCart();
}

/* OPEN CART */
function showCart() {
 openCart();
}

function openCart() {
 document.getElementById('cartDrawer').classList.add('open');
 document.getElementById('cartOverlay').classList.add('open');
 document.getElementById('cartDrawer').setAttribute('aria-hidden','false');
 document.body.classList.add('cart-locked');
}

/* CLOSE CART */
function closeCart() {
 document.getElementById('cartDrawer').classList.remove('open');
 document.getElementById('cartOverlay').classList.remove('open');
 document.getElementById('cartDrawer').setAttribute('aria-hidden','true');
 document.body.classList.remove('cart-locked');
}

/* CONVERT PRICE INTO NUMBER */
function priceNumber(price) {
 const value = Number(String(price).replace(/^[^0-9]*/,'').replace(/[^0-9.]/g,''));
 return Number.isFinite(value) ? value : 0;
}

/* UPDATE CART */
function updateCart() {
 const items = document.getElementById('cartItems');

 const totalCount = bag.reduce((sum,item) => sum + item.quantity,0);

 document.getElementById('count').textContent =
  String(totalCount).padStart(2,'0');

 document.getElementById('cartItemCount').textContent =
  '(' + totalCount + ')';

 if (!bag.length) {
  items.innerHTML = '<div class="cart-empty">Your bag is empty.</div>';
 } else {

  items.innerHTML = bag.map((item,index) => `
   <article class="cart-item">
    <img src="${item.image}" alt="${item.name}" onerror="this.style.visibility='hidden'">

    <div>
     <h3>${item.name}</h3>
     <div class="cart-item-price">${item.price}</div>

     <div class="cart-item-actions">
      <button class="qty-btn" onclick="changeCartQuantity(${index},-1)" aria-label="Decrease quantity">−</button>

      <span class="qty-value">${item.quantity}</span>

      <button class="qty-btn" onclick="changeCartQuantity(${index},1)" aria-label="Increase quantity">+</button>

      <button class="remove-item" onclick="removeCartItem(${index})">Remove</button>
     </div>
    </div>
   </article>
  `).join('');
 }

 const subtotal = bag.reduce((sum,item) => {
  return sum + priceNumber(item.price) * item.quantity;
 },0);

 document.getElementById('cartSubtotal').textContent =
  'PKR ' + subtotal.toLocaleString('en-PK');
}

/* CHANGE QUANTITY */
function changeCartQuantity(index,change) {
 if (!bag[index]) return;

 bag[index].quantity += change;

 if (bag[index].quantity <= 0) {
  bag.splice(index,1);
 }

 updateCart();
}

/* REMOVE PRODUCT */
function removeCartItem(index) {
 bag.splice(index,1);
 updateCart();
}

/* SEE MORE / SHOW LESS */
function toggleGallery() {
 const cards = document.querySelectorAll('#gallery .gallery-card');
 const button = document.getElementById('seeMoreBtn');

 const expanded = button.getAttribute('aria-expanded') !== 'true';

 cards.forEach((card,index) => {
  card.hidden = !expanded && index >= 8;
 });

 button.setAttribute('aria-expanded',String(expanded));

 button.textContent = expanded
  ? 'SHOW LESS'
  : 'SEE MORE — 7 MORE DESIGNS';
}

/* INITIAL GALLERY STATE */
document.addEventListener('DOMContentLoaded',function() {
 const cards = document.querySelectorAll('#gallery .gallery-card');

 cards.forEach((card,index) => {
  card.hidden = index >= 8;
 });
});

/* IMAGE FALLBACK */
document.querySelectorAll('#gallery .gallery-image-wrap img').forEach(img => {
 img.addEventListener('error',function() {
  img.classList.add('image-failed');
  img.parentElement.classList.add('image-fallback');
 },{once:true});
});

/* INITIAL CART */
updateCart();

/* ESCAPE KEY CLOSES CART */
document.addEventListener('keydown',e => {
 if (e.key === 'Escape') closeCart();
});
