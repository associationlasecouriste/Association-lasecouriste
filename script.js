// Adresse e-mail de contact de l'association (à modifier si besoin)
const CONTACT_EMAIL = 'contact@lasecouriste.fr';

document.addEventListener('DOMContentLoaded', () => {
  // Année du footer
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // E-mail affiché
  document.querySelectorAll('.js-email').forEach((a) => {
    a.href = `mailto:${CONTACT_EMAIL}`;
    a.textContent = CONTACT_EMAIL;
  });

  // Menu mobile
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('menu');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Filtres des formations
  const chips = document.querySelectorAll('.chip');
  const formations = document.querySelectorAll('.formation');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    const f = chip.dataset.filter;
    formations.forEach((el) => {
      const cats = el.dataset.cat.split(' ');
      el.classList.toggle('hidden', f !== 'all' && !cats.includes(f));
    });
  }));

  // Pré-remplir l'objet du formulaire depuis les boutons
  const objet = document.getElementById('objet');
  document.querySelectorAll('[data-formation]').forEach((btn) => btn.addEventListener('click', () => {
    const val = btn.dataset.formation;
    if (objet && [...objet.options].some((o) => o.value === val)) objet.value = val;
  }));

  // Formulaire de contact -> ouvre le client mail
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      let ok = true;
      form.querySelectorAll('[required]').forEach((field) => {
        const valid = field.value.trim() !== '' && (field.type !== 'email' || /\S+@\S+\.\S+/.test(field.value));
        field.classList.toggle('invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) {
        status.textContent = 'Merci de compléter correctement tous les champs.';
        status.style.color = 'var(--red)';
        return;
      }
      const d = new FormData(form);
      const subject = `[Site] ${d.get('objet')} — ${d.get('nom')}`;
      const body = `${d.get('message')}\n\n${d.get('nom')}\n${d.get('email')}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Votre messagerie va s\'ouvrir pour envoyer le message. Merci !';
      status.style.color = 'green';
      form.reset();
    });
  }

  // Apparition au défilement
  const els = document.querySelectorAll('.card, .formation, .values li, details, .cta-panel, .stats-grid > div');
  els.forEach((el) => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('visible'));
  }
});
