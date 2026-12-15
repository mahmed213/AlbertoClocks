/* Additions: regex validation, checkout, success modal, menu, animations (jQuery) */
$(function () {

 /* ---------- REGEX VALIDATION ---------- */
 const rules = {
  name:    [/^\p{L}[\p{L}\p{M} .'-]{2,49}$/u, 'Enter 3 to 50 letters (no numbers).'],
  email:   [/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/, 'Enter a valid email, e.g. name@example.com.'],
  subject: [/^[^<>]{3,100}$/, 'Subject needs 3 to 100 characters, without < or >.'],
  message: [/^[^<>]{10,1000}$/, 'Please write 10 to 1000 characters, without < or >.'],
  phone:   [/^(?:\+92|0092|0)[ -]?3\d{2}[ -]?\d{7}$/, 'Use a Pakistani mobile number, e.g. 0300-1234567.'],
  city:    [/^\p{L}[\p{L}\p{M} .'-]{1,39}$/u, 'Enter your city name.'],
  address: [/^[^<>]{10,200}$/, 'Enter the full address (at least 10 characters).']
 };
 const fields = {
  repairName:'name', repairPhone:'phone', repairProblem:'message',
  customerName:'name', customerEmail:'email', customerSubject:'subject', customerMessage:'message',
  orderName:'name', orderPhone:'phone', orderEmail:'email', orderCity:'city', orderAddress:'address'
 };

 // Give each contact field a place for its error text
 $('#contactForm').find('input, textarea').each(function () {
  $(this).wrap('<div class="form-field"></div>')
   .after('<small class="field-error" id="' + this.id + 'Error" aria-live="polite"></small>')
   .attr('aria-describedby', this.id + 'Error');
 });

 function validate($field) {
  const [pattern, error] = rules[fields[$field.attr('id')]];
  const value = $field.val().trim().replace(/\s*\n\s*/g, ' ');
  const ok = pattern.test(value);
  $field.toggleClass('is-valid', ok).toggleClass('is-invalid', !ok).attr('aria-invalid', !ok);
  $field.siblings('.field-error, .invalid-feedback').text(ok ? '' : error);
  return ok;
 }

 function validateForm($form) {
  let $firstBad = null;
  $form.find('input, textarea').each(function () {
   if (!validate($(this)) && !$firstBad) $firstBad = $(this);
  });
  if ($firstBad) $firstBad.trigger('focus');
  return !$firstBad;
 }

 function clearForm($form) {
  $form[0].reset();
  $form.find('input, textarea').removeClass('is-valid is-invalid').removeAttr('aria-invalid');
  $form.find('.field-error, .invalid-feedback').text('');
 }

 $('#contactForm, #checkoutForm, #repairForm')
  .on('blur', 'input, textarea', function () { if (this.value) validate($(this)); })
  .on('input', '.is-invalid', function () { validate($(this)); });

 $('#contactForm').on('submit', function (e) {
  e.preventDefault();
  if (!validateForm($(this))) return;
  message('Thank you! Your message has been received.');
  clearForm($(this));
 });

 /* ---------- REPAIR REQUEST ---------- */
 $('#repairForm').on('submit', function (e) {
  e.preventDefault();
  if (!validateForm($(this))) return;
  message('Thank you! Your repair request details are complete.');
  clearForm($(this));
 });

 /* ---------- CHECKOUT ---------- */
 const checkoutModal = new bootstrap.Modal('#checkoutModal');
 const successModal = new bootstrap.Modal('#successModal');
 const money = n => 'PKR ' + n.toLocaleString('en-PK');
 const total = () => bag.reduce((s, i) => s + priceNumber(i.price) * i.quantity, 0);

 function fillSummary($list) {
  $list.empty();
  bag.forEach(item => {
   $('<li>').append(
    $('<span>').text(item.name + ' × ' + item.quantity),
    $('<span>').text(money(priceNumber(item.price) * item.quantity))
   ).appendTo($list);
  });
 }

 window.checkoutCart = function () {
  if (!bag.length) { message('Your bag is empty.'); return; }
  closeCart();
  fillSummary($('#checkoutSummary'));
  $('#checkoutTotal').text(money(total()));
  checkoutModal.show();
 };

 $('#checkoutForm').on('submit', function (e) {
  e.preventDefault();
  if (!bag.length || !validateForm($(this))) return;

  $('#successName').text($('#orderName').val().trim());
  $('#successId').text('ALB-' + Date.now().toString().slice(-8));
  fillSummary($('#successSummary'));
  $('#successTotal').text(money(total()));

  bag = [];
  updateCart();
  clearForm($(this));
  $('#checkoutModal').one('hidden.bs.modal', () => successModal.show());
  checkoutModal.hide();
 });

 /* ---------- MOBILE MENU ---------- */
 const setMenu = open => {
  $('header nav').toggleClass('open', open);
  $('.menu-toggle').attr('aria-expanded', open);
 };
 $('.menu-toggle').on('click', () => setMenu(!$('header nav').hasClass('open')));
 $('header nav a').on('click', () => setMenu(false));

 /* ---------- IMAGE FALLBACK (wall clocks) ---------- */
 $('.wallclock-card img').each(function () {
  const img = this;
  const useFallback = () => { img.onerror = null; img.src = 'assets/images/placeholder.svg'; };
  img.onerror = useFallback;
  if (img.complete && !img.naturalWidth) useFallback();
 });

 // Gallery photos that failed before the page script ran
 $('#gallery .gallery-image-wrap img').each(function () {
  if (this.complete && !this.naturalWidth) $(this).addClass('image-failed').parent().addClass('image-fallback');
 });

 /* ---------- ANIMATIONS ---------- */
 if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if (!entry.isIntersecting) return;
   observer.unobserve(entry.target);
   $(entry.target).addClass('visible')
    // remove afterwards so hover effects work again
    .one('animationend', function () { $(this).removeClass('reveal visible'); });
  }), { threshold: 0.1 });

  $('.info-card, .repair-form, .section-top, .lab, .gallery-card, .film-frame, .wallclock-card, .edition, .manifesto h2, .contact-form, .clock-container')
   .addClass('reveal').each(function () { observer.observe(this); });
 }

 $('.variant').on('click', function () {
  const watch = $('#showcaseWatch').removeClass('swap')[0];
  void watch.offsetWidth;
  $(watch).addClass('swap');
 });

 new MutationObserver(() => {
  const $cart = $('.cart').removeClass('bump');
  void $cart[0].offsetWidth;
  $cart.addClass('bump');
 }).observe(document.getElementById('count'), { childList: true });

 // Play the film only while it is on screen
 const video = document.getElementById('watchVideo');
 if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  new IntersectionObserver(([entry]) => {
   if (entry.isIntersecting) video.play().catch(() => {});
   else video.pause();
  }, { threshold: 0.5 }).observe(video);
 }

 /* ---------- BACK TO TOP ---------- */
 $(window).on('scroll', () => $('.to-top').toggleClass('show', window.scrollY > 600));
 $('.to-top').on('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});
