(() => {
  'use strict';

  const $ = (sel, racine = document) => racine.querySelector(sel);
  const $$ = (sel, racine = document) => [...racine.querySelectorAll(sel)];

  const config = window.NOEL_CONFIG || {};
  const sansAnimation = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Le stockage peut être bloqué (navigation privée) : le site doit marcher sans. */
  const memoire = {
    lire(cle) { try { return localStorage.getItem(cle); } catch { return null; } },
    ecrire(cle, valeur) { try { localStorage.setItem(cle, valeur); } catch { /* ignoré */ } }
  };

  /* ---------- Guirlande ---------- */
  const guirlande = $('#guirlande');
  function dessinerGuirlande() {
    const nombre = Math.ceil(guirlande.clientWidth / 34);
    guirlande.replaceChildren(...Array.from({ length: nombre }, () => {
      const ampoule = document.createElement('span');
      ampoule.className = 'ampoule';
      return ampoule;
    }));
  }

  /* ---------- Neige ---------- */
  const toile = $('#neige');
  const ctx = toile.getContext('2d');
  const boutonNeige = $('#bouton-neige');
  let flocons = [];
  let image = 0;
  let neige = (memoire.lire('noel2026-neige') ?? (sansAnimation.matches ? 'non' : 'oui')) === 'oui';

  function dimensionner() {
    const ratio = window.devicePixelRatio || 1;
    toile.width = toile.clientWidth * ratio;
    toile.height = toile.clientHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const nombre = Math.min(120, Math.round(toile.clientWidth / 9));
    flocons = Array.from({ length: nombre }, () => ({
      x: Math.random() * toile.clientWidth,
      y: Math.random() * toile.clientHeight,
      r: 1 + Math.random() * 2.6,
      v: .35 + Math.random() * .8,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function tomber() {
    const l = toile.clientWidth;
    const h = toile.clientHeight;
    ctx.clearRect(0, 0, l, h);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.shadowColor = 'rgba(80,110,160,.6)'; // reste visible sur fond clair
    ctx.shadowBlur = 3;
    for (const f of flocons) {
      f.y += f.v;
      f.phase += .012;
      f.x += Math.sin(f.phase) * .45;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * l; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    image = requestAnimationFrame(tomber);
  }

  function reglerNeige() {
    cancelAnimationFrame(image);
    boutonNeige.setAttribute('aria-pressed', String(neige));
    if (neige) tomber();
    else ctx.clearRect(0, 0, toile.clientWidth, toile.clientHeight);
  }

  boutonNeige.addEventListener('click', () => {
    neige = !neige;
    memoire.ecrire('noel2026-neige', neige ? 'oui' : 'non');
    reglerNeige();
  });

  let largeur = window.innerWidth;
  window.addEventListener('resize', () => {
    // sur mobile, la barre d'adresse change la hauteur en permanence
    if (window.innerWidth === largeur) return;
    largeur = window.innerWidth;
    dessinerGuirlande();
    dimensionner();
    reglerNeige();
  });

  /* ---------- Fenêtres (l'adresse suit la fenêtre ouverte, ----------
     ---------- le bouton « retour » du téléphone la ferme)  ---------- */
  const fenetres = $$('dialog.fiche');

  function synchroniser() {
    const id = location.hash.slice(1);
    let cible = fenetres.find(f => f.id === id);
    if (cible && cible.id === 'merci' && !choixActuel()) cible = undefined;

    fenetres.forEach(f => { if (f !== cible && f.open) f.close(); });
    if (cible && !cible.open) {
      cible.showModal();
      const defilement = $('.fiche__defilement', cible);
      defilement.scrollTop = 0;
      const piste = $('.galerie__piste', cible);
      if (piste) { piste.scrollLeft = 0; piste.dispatchEvent(new Event('scroll')); }
      if (cible.id === 'merci') feter();
    }
  }

  function ouvrir(id) {
    history.pushState({ fenetre: true }, '', '#' + id);
    synchroniser();
  }

  function quitterAdresse() {
    if (history.state && history.state.fenetre) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
  }

  fenetres.forEach(fenetre => {
    fenetre.addEventListener('close', () => {
      // fermeture par la croix ou Échap : l'adresse désigne encore cette fenêtre
      if (location.hash === '#' + fenetre.id) quitterAdresse();
    });
    fenetre.addEventListener('click', e => {
      // un clic sur le fond assombri cible la fenêtre elle-même
      if (e.target === fenetre || e.target.closest('[data-close]')) fenetre.close();
    });
  });

  window.addEventListener('popstate', synchroniser);

  $$('[data-open]').forEach(b => b.addEventListener('click', () => ouvrir(b.dataset.open)));

  /* ---------- Galeries ---------- */
  $$('.galerie').forEach(galerie => {
    const piste = $('.galerie__piste', galerie);
    const total = piste.children.length;

    const fleche = (sens, classe, signe, libelle) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'galerie__fleche ' + classe;
      b.textContent = signe;
      b.setAttribute('aria-label', libelle);
      b.addEventListener('click', () => piste.scrollBy({
        left: sens * piste.clientWidth,
        behavior: sansAnimation.matches ? 'auto' : 'smooth'
      }));
      return b;
    };
    const avant = fleche(-1, 'galerie__fleche--avant', '‹', 'Photo précédente');
    const apres = fleche(1, 'galerie__fleche--apres', '›', 'Photo suivante');
    const compteur = document.createElement('span');
    compteur.className = 'galerie__compteur';
    galerie.append(avant, apres, compteur);

    const actualiser = () => {
      const i = piste.clientWidth ? Math.round(piste.scrollLeft / piste.clientWidth) : 0;
      compteur.textContent = `${i + 1} / ${total}`;
      avant.disabled = i <= 0;
      apres.disabled = i >= total - 1;
    };
    piste.addEventListener('scroll', actualiser, { passive: true });
    actualiser();
  });

  /* ---------- Choix du cadeau ---------- */
  function choixActuel() {
    const id = memoire.lire('noel2026-choix') || choixEnCours;
    return fenetres.find(f => f.id === id && f.dataset.nom);
  }
  let choixEnCours = null;

  function afficherChoix() {
    const choix = choixActuel();
    $$('[data-carte]').forEach(c => c.classList.toggle('carte--choisie', !!choix && c.dataset.carte === choix.id));
    $('#rappel').hidden = !choix;
    if (!choix) return;

    const nom = choix.dataset.nom;
    const message = `Joyeux Noël ! 🎄 Nous avons choisi notre cadeau : « ${nom} » 🎁`;
    const texte = encodeURIComponent(message);
    const telephone = (config.telephone || '').replace(/[^\d+]/g, '');

    $('#rappel-nom').textContent = nom;
    $('#merci-nom').textContent = nom;
    $('#merci-message').textContent = message;
    $('#envoi-whatsapp').href = `https://wa.me/${telephone.replace('+', '')}?text=${texte}`;
    $('#envoi-sms').href = `sms:${telephone}?&body=${texte}`;
    $('#envoi-email').href = `mailto:${config.email || ''}?subject=${encodeURIComponent('Notre cadeau de Noël 🎁')}&body=${texte}`;
    $('#merci-statut').textContent = '';
  }

  $$('[data-choose]').forEach(bouton => bouton.addEventListener('click', () => {
    choixEnCours = bouton.dataset.choose;
    memoire.ecrire('noel2026-choix', choixEnCours);
    afficherChoix();
    // la confirmation remplace la fiche : « retour » ramène à la liste
    history.replaceState(history.state, '', '#merci');
    synchroniser();
  }));

  const boutonPartage = $('#envoi-partage');
  if (navigator.share) {
    boutonPartage.hidden = false;
    boutonPartage.addEventListener('click', async () => {
      try {
        await navigator.share({ text: $('#merci-message').textContent });
      } catch (e) {
        if (e.name !== 'AbortError') {
          $('#merci-statut').textContent = 'Le partage a échoué, essayez un autre bouton.';
        }
      }
    });
  }

  $('#envoi-copie').addEventListener('click', async () => {
    const statut = $('#merci-statut');
    try {
      await navigator.clipboard.writeText($('#merci-message').textContent);
      statut.textContent = 'Message copié !';
    } catch {
      window.getSelection().selectAllChildren($('#merci-message'));
      statut.textContent = 'Message sélectionné : copiez-le à la main.';
    }
  });

  /* ---------- Confettis ---------- */
  function feter() {
    if (sansAnimation.matches) return;
    const zone = $('#confettis');
    const couleurs = ['#b3192f', '#f2c14e', '#1f5c46', '#6cc4ff', '#ff8fa3'];
    zone.replaceChildren();
    const hauteur = zone.clientHeight + 40;
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + '%';
      c.style.background = couleurs[i % couleurs.length];
      zone.append(c);
      c.animate(
        [
          { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
          { transform: `translate(${(Math.random() - .5) * 140}px, ${hauteur}px) rotate(${Math.random() * 900}deg)`, opacity: .7 }
        ],
        { duration: 1800 + Math.random() * 1800, delay: Math.random() * 600, easing: 'ease-in', fill: 'forwards' }
      ).onfinish = () => c.remove();
    }
  }

  /* ---------- Apparition des cartes ---------- */
  if ('IntersectionObserver' in window && !sansAnimation.matches) {
    const observateur = new IntersectionObserver(entrees => {
      entrees.filter(e => e.isIntersecting).forEach(e => {
        e.target.classList.add('visible');
        observateur.unobserve(e.target);
      });
    }, { threshold: .1 });
    $$('.carte').forEach(c => { c.classList.add('apparition'); observateur.observe(c); });
  }

  /* ---------- Démarrage ---------- */
  dessinerGuirlande();
  dimensionner();
  reglerNeige();
  afficherChoix();
  synchroniser();
})();
