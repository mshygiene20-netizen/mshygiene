/* ============================================================
   MS HYGIÈNE — Interactions du site
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fmt = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n));

  /* ---------- Année footer ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Header au scroll + retour en haut ---------- */
  const header = $('#header');
  const toTop = $('#to-top');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
    toTop.classList.toggle('visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Menu mobile ---------- */
  const burger = $('#burger');
  const nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('.nav-link', nav).forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* Lien actif selon la section visible */
  const sections = ['accueil', 'services', 'produits', 'apropos', 'tarifs', 'realisations', 'contact']
    .map((id) => document.getElementById(id)).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        $$('.nav-link').forEach((l) =>
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- Révélation au scroll ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  /* ---------- Compteurs animés ---------- */
  const animateCounter = (el) => {
    const target = +el.dataset.target;
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { animateCounter(e.target); counterObserver.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  $$('.counter').forEach((el) => counterObserver.observe(el));

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
  }

  /* ---------- Tarifs : mensuel / annuel ---------- */
  const toggleBtns = $$('.toggle-btn');
  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach((b) => b.classList.toggle('active', b === btn));
      const period = btn.dataset.period;
      $$('.price-value').forEach((el) => {
        el.textContent = fmt(period === 'yearly' ? el.dataset.yearly : el.dataset.monthly);
      });
      showToast(period === 'yearly'
        ? '💚 Formule annuelle : −20 % appliqués sur le prix mensuel.'
        : 'Facturation mensuelle affichée.');
    });
  });

  /* Choix d'un forfait → pré-remplit le formulaire */
  $$('[data-plan]').forEach((link) => {
    link.addEventListener('click', () => {
      const plan = link.dataset.plan;
      const select = $('#service');
      [...select.options].forEach((o) => { if (o.text.includes(plan)) select.value = o.value || o.text; });
      const msg = $('#message');
      if (!msg.value) msg.value = `Bonjour, je suis intéressé par la formule ${plan}. Merci de me recontacter pour un devis.`;
      showToast(`Formule ${plan} sélectionnée — complétez le formulaire pour recevoir votre devis.`);
    });
  });

  /* ---------- Calculateur de devis ---------- */
  const surfaceInput = $('#surface');
  const surfaceVal = $('#surface-val');
  const typeSelect = $('#type-lieu');
  const freqSelect = $('#frequence');
  const optDes = $('#opt-desinfection');
  const optVit = $('#opt-vitres');
  const optPost = $('#opt-postchantier');

  function computeQuote() {
    const surface = +surfaceInput.value;
    const rate = +typeSelect.value;                       // DA / m² / passage
    const [perMonth, discount] = freqSelect.value.split('|').map(Number);
    let perPassage = surface * rate;
    if (optDes.checked) perPassage *= 1.30;
    if (optPost.checked) perPassage *= 1.40;
    if (optVit.checked) perPassage += 6000;
    perPassage = Math.max(perPassage, 6000);              // minimum de passage
    const monthly = perPassage * perMonth * (1 - discount);
    return { surface, perPassage, monthly, perMonth };
  }

  function renderQuote() {
    surfaceVal.textContent = fmt(+surfaceInput.value);
    const q = computeQuote();
    $('#result-passage').textContent = fmt(q.perPassage);
    $('#result-month').textContent = fmt(q.monthly);
    return q;
  }
  [surfaceInput, typeSelect, freqSelect, optDes, optVit, optPost]
    .forEach((el) => el.addEventListener('input', renderQuote));
  let lastQuote = renderQuote();

  $('#send-estimate').addEventListener('click', () => {
    const q = renderQuote();
    lastQuote = q;
    const typeLabel = typeSelect.selectedOptions[0].dataset.label;
    const freqLabel = freqSelect.selectedOptions[0].dataset.label;
    const options = [];
    if (optDes.checked) options.push('désinfection complète');
    if (optVit.checked) options.push('vitrerie intérieure');
    if (optPost.checked) options.push('état post-chantier');
    const msg = $('#message');
    msg.value =
      `Bonjour, voici mon estimation en ligne : ${typeLabel} de ${fmt(q.surface)} m², ` +
      `fréquence « ${freqLabel} »` + (options.length ? `, options : ${options.join(', ')}` : '') +
      `. Estimation : ${fmt(q.perPassage)} DA/passage, soit ${fmt(q.monthly)} DA/mois. ` +
      `Merci de me confirmer un devis ferme.`;
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('#nom').focus({ preventScroll: true }), 700);
    showToast('✅ Estimation ajoutée au formulaire — il ne reste qu’à l’envoyer !');
  });

  /* ---------- Galerie : filtres ---------- */
  const filterBtns = $$('.filter-btn');
  const galleryItems = $$('.gallery-item');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      galleryItems.forEach((item) => {
        const show = f === 'all' || item.dataset.category === f;
        item.classList.toggle('hidden', !show);
        if (show) { item.classList.add('visible'); }
      });
    });
  });

  /* ---------- Témoignages : carrousel ---------- */
  const track = $('#testimonial-track');
  const slides = $$('.testimonial', track);
  const dotsWrap = $('#testimonial-dots');
  let current = 0;
  let autoTimer;

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', `Voir le témoignage ${i + 1}`);
    d.addEventListener('click', () => { goTo(i); restartAuto(); });
    dotsWrap.appendChild(d);
  });
  const dots = $$('button', dotsWrap);

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('active', di === current));
  }
  function restartAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 5500);
  }
  $('#prev-testimonial').addEventListener('click', () => { goTo(current - 1); restartAuto(); });
  $('#next-testimonial').addEventListener('click', () => { goTo(current + 1); restartAuto(); });
  /* Swipe tactile */
  let touchX = null;
  track.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) { goTo(current + (dx < 0 ? 1 : -1)); restartAuto(); }
    touchX = null;
  }, { passive: true });
  goTo(0); restartAuto();

  /* ---------- FAQ : accordéon ---------- */
  $$('.faq-item').forEach((item) => {
    const btn = $('.faq-question', item);
    const answer = $('.faq-answer', item);
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach((other) => {
        other.classList.remove('open');
        $('.faq-question', other).setAttribute('aria-expanded', 'false');
        $('.faq-answer', other).style.maxHeight = '0px';
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Formulaire de contact ---------- */
  const form = $('#contact-form');
  const fields = {
    nom: $('#nom'), tel: $('#tel'), email: $('#email'),
  };
  const phoneRegex = /^(\+213|0)(5|6|7)\d{8}$/;

  function setValid(input, valid) {
    const field = input.closest('.form-field');
    field.classList.toggle('invalid', !valid);
    const err = $('.error-msg', field);
    if (err) err.hidden = valid;
    return valid;
  }
  fields.nom.addEventListener('input', () => setValid(fields.nom, fields.nom.value.trim().length >= 2));
  fields.tel.addEventListener('input', () =>
    setValid(fields.tel, phoneRegex.test(fields.tel.value.replace(/[\s-]/g, ''))));
  fields.email.addEventListener('input', () =>
    setValid(fields.email, !fields.email.value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value)));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const okNom = setValid(fields.nom, fields.nom.value.trim().length >= 2);
    const okTel = setValid(fields.tel, phoneRegex.test(fields.tel.value.replace(/[\s-]/g, '')));
    const okEmail = setValid(fields.email, !fields.email.value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value));
    if (!(okNom && okTel && okEmail)) {
      showToast('⚠️ Merci de corriger les champs surlignés en rouge.');
      (okNom ? fields.tel : fields.nom).focus();
      return;
    }

    const btn = $('#submit-btn');
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';

    /* Simulation d'envoi (aucun backend sur un site statique) */
    setTimeout(() => {
      const ref = 'MS-' + new Date().getFullYear() + '-' +
        String(Math.floor(1000 + Math.random() * 9000));
      $('#ref-number').textContent = ref;
      const success = $('#form-success');
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      btn.disabled = false;
      btn.textContent = 'Envoyer ma demande de devis →';
      showToast(`🎉 Merci ${fields.nom.value.trim().split(' ')[0]} ! Votre demande ${ref} est bien reçue.`);
      form.reset();
    }, 900);
  });

  /* Date minimum = aujourd'hui */
  const dateInput = $('#date');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];
})();
