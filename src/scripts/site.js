// Picnic Club — small progressive enhancements. Everything works without this file.
/* The site's visits: the page and where people came from. No cookies, and nothing kept in the browser. Reloading or going back is not another visit. */
try { if (!navigator.webdriver) navigator.sendBeacon('/visita', JSON.stringify({ c: location.pathname, o: /^(reload|back_forward)$/.test((performance.getEntriesByType('navigation')[0] || {}).type) ? location.hostname : document.referrer ? new URL(document.referrer).hostname : '' })); } catch (e) { /* counting never breaks the page */ }

(() => {
  const root = document.documentElement;
  const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // The words this file writes, in the page's language.
  const TEXT = {
    en: {
      playVideo: 'Play video', pauseVideo: 'Pause video', playVideos: 'Play videos', pauseVideos: 'Pause videos',
      enquiryTitle: 'Thank you.', enquiryText: 'We’ve received your enquiry and will be in touch shortly.',
      reviewTitle: 'Thank you.', reviewText: 'Your review has reached us. It will appear on this page once we have read it.',
      tick: 'Please tick this box to continue.', choose: 'Please choose an option.', fill: 'Please fill this in.',
      email: 'Please check the email address, for example name@example.com.',
      minLength: 'Please write at least {n} characters.', min: 'Please enter {n} or more.',
      attention: 'Some details need your attention.',
      notConnected: 'This preview is not connected yet. Please write to hello@picnicclub.pt or message us on WhatsApp.',
      sending: 'Sending…', failed: 'We could not send this just now. Please try again in a moment, or write to hello@picnicclub.pt.',
      wait: 'We have received several messages from this connection. Please try again in an hour, or write to hello@picnicclub.pt.',
      check: 'Please check this.',
    },
    pt: {
      playVideo: 'Reproduzir o vídeo', pauseVideo: 'Pausar o vídeo', playVideos: 'Reproduzir os vídeos', pauseVideos: 'Pausar os vídeos',
      enquiryTitle: 'Obrigado.', enquiryText: 'Recebemos o seu pedido e entraremos em contacto muito em breve.',
      reviewTitle: 'Obrigado.', reviewText: 'O seu testemunho chegou até nós. Vai aparecer nesta página depois de o lermos.',
      tick: 'Assinale esta caixa para continuar.', choose: 'Escolha uma opção.', fill: 'Preencha este campo.',
      email: 'Confirme o endereço de email, por exemplo nome@exemplo.pt.',
      minLength: 'Escreva pelo menos {n} caracteres.', min: 'Indique {n} ou mais.',
      attention: 'Alguns campos precisam da sua atenção.',
      notConnected: 'Esta pré-visualização ainda não está ligada. Escreva-nos para hello@picnicclub.pt ou envie-nos uma mensagem pelo WhatsApp.',
      sending: 'A enviar…', failed: 'Não foi possível enviar agora. Tente de novo daqui a pouco, ou escreva-nos para hello@picnicclub.pt.',
      wait: 'Recebemos várias mensagens a partir desta ligação. Tente de novo daqui a uma hora, ou escreva-nos para hello@picnicclub.pt.',
      check: 'Confirme este campo.',
    },
    es: {
      playVideo: 'Reproducir el vídeo', pauseVideo: 'Pausar el vídeo', playVideos: 'Reproducir los vídeos', pauseVideos: 'Pausar los vídeos',
      enquiryTitle: 'Gracias.', enquiryText: 'Hemos recibido su solicitud y nos pondremos en contacto con usted muy pronto.',
      reviewTitle: 'Gracias.', reviewText: 'Su opinión nos ha llegado. Aparecerá en esta página cuando la hayamos leído.',
      tick: 'Marque esta casilla para continuar.', choose: 'Elija una opción.', fill: 'Rellene este campo.',
      email: 'Revise la dirección de email, por ejemplo nombre@ejemplo.es.',
      minLength: 'Escriba al menos {n} caracteres.', min: 'Indique {n} o más.',
      attention: 'Algunos campos necesitan su atención.',
      notConnected: 'Esta vista previa aún no está conectada. Escríbanos a hello@picnicclub.pt o envíenos un mensaje por WhatsApp.',
      sending: 'Enviando…', failed: 'No se ha podido enviar ahora. Inténtelo de nuevo dentro de un momento, o escríbanos a hello@picnicclub.pt.',
      wait: 'Hemos recibido varios mensajes desde esta conexión. Inténtelo de nuevo dentro de una hora, o escríbanos a hello@picnicclub.pt.',
      check: 'Revise este campo.',
    },
    fr: {
      playVideo: 'Lire la vidéo', pauseVideo: 'Mettre la vidéo en pause', playVideos: 'Lire les vidéos', pauseVideos: 'Mettre les vidéos en pause',
      enquiryTitle: 'Merci.', enquiryText: 'Nous avons bien reçu votre demande et reviendrons vers vous très bientôt.',
      reviewTitle: 'Merci.', reviewText: 'Votre avis nous est bien parvenu. Il apparaîtra sur cette page dès que nous l’aurons lu.',
      tick: 'Cochez cette case pour continuer.', choose: 'Choisissez une option.', fill: 'Remplissez ce champ.',
      email: 'Vérifiez l’adresse e-mail, par exemple nom@exemple.fr.',
      minLength: 'Écrivez au moins {n}\u00a0caractères.', min: 'Indiquez {n} ou plus.',
      attention: 'Certains champs demandent votre attention.',
      notConnected: 'Cet aperçu n’est pas encore relié. Écrivez-nous à hello@picnicclub.pt ou envoyez-nous un message sur WhatsApp.',
      sending: 'Envoi…', failed: 'L’envoi n’a pas abouti. Réessayez dans un instant, ou écrivez-nous à hello@picnicclub.pt.',
      wait: 'Nous avons reçu plusieurs messages depuis cette connexion. Réessayez dans une heure, ou écrivez-nous à hello@picnicclub.pt.',
      check: 'Vérifiez ce champ.',
    },
  };
  // the page's language: the first part of <html lang> (pt-PT → pt), English when it is not one of these
  const say = TEXT[root.lang.split('-')[0]] || TEXT.en;

  // ------------------------------------------------------------ language
  // The language switch (EN · PT · ES · FR) is the only thing that writes a choice on the device
  // (see the Cookies page);
  // the <head> of an English page reads it on the first page of a visit.
  document.querySelectorAll('[data-lang]').forEach((link) => {
    link.addEventListener('click', () => {
      try { localStorage.setItem('picnic-lang', link.dataset.lang); } catch (e) { /* private window: the switch still works */ }
    });
  });
  // The language in the bar is a <details>: it opens and closes by itself, and this closes it the way
  // a menu closes — Escape (the focus goes back to «EN»), a click anywhere else, the focus leaving it.
  const langDrop = document.querySelector('.lang-drop');
  if (langDrop) {
    langDrop.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !langDrop.open) return;
      langDrop.open = false;
      langDrop.querySelector('summary').focus();
    });
    document.addEventListener('click', (event) => { if (langDrop.open && !langDrop.contains(event.target)) langDrop.open = false; });
    langDrop.addEventListener('focusout', (event) => { if (event.relatedTarget && !langDrop.contains(event.relatedTarget)) langDrop.open = false; });
  }

  // ------------------------------------------------------------ header over the film
  // The <head> already wrote data-scrolled before the first paint. Hysteresis: turn solid
  // after 80px, transparent again only above 40px, so the header never flickers.
  if (root.dataset.hero === 'on') {
    const decide = () => {
      const y = window.scrollY;
      const now = root.dataset.scrolled;
      if (now !== 'yes' && y > 80) root.dataset.scrolled = 'yes';
      else if (now !== 'no' && y < 40) root.dataset.scrolled = 'no';
    };
    window.addEventListener('scroll', decide, { passive: true });
    window.addEventListener('pageshow', decide);
    document.addEventListener('visibilitychange', decide);
    decide();
  }
  // Transitions are armed only after the first state has painted.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

  // ------------------------------------------------------------ mobile menu
  const menu = document.getElementById('menu');
  const opener = document.querySelector('.menu-button');
  if (menu && opener && typeof menu.showModal === 'function') {
    // Closed with a tap, the focus goes back to the menu button without the ring, which Safari on a
    // phone otherwise leaves drawn round it; closed from the keyboard, it comes back with the ring.
    let byPointer = false;
    opener.addEventListener('click', () => {
      menu.showModal();
      // The browser hands the focus to the first link, the logo, and Safari rings it even after
      // a tap. The menu itself takes it instead: nothing is ringed, and Tab still starts at the logo.
      menu.focus({ preventScroll: true });
      opener.setAttribute('aria-expanded', 'true');
    });
    menu.addEventListener('close', () => {
      opener.setAttribute('aria-expanded', 'false');
      opener.focus({ focusVisible: !byPointer });
      byPointer = false;
    });
    menu.addEventListener('click', (event) => {
      if (event.target.closest('[data-close]') || event.target.closest('a')) {
        byPointer = event.detail > 0; // a tap or a click; Enter and Space give 0
        menu.close();
      }
    });
    opener.setAttribute('aria-expanded', 'false');
  }

  // ------------------------------------------------------------ experiences panel
  // CSS opens it on hover and on focus; Escape closes it and leaves the focus on «Experiences»,
  // and it stays closed until the pointer or the focus leaves it.
  const drop = document.querySelector('.nav__drop');
  if (drop) {
    const reopen = () => { delete drop.dataset.closed; };
    drop.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || drop.dataset.closed !== undefined) return;
      drop.dataset.closed = '';
      drop.querySelector('.nav__drop-link').focus();
    });
    // Back in reach when the pointer comes in again or the focus leaves. Not when the pointer leaves:
    // the focus is still on «Experiences» then, and the panel would open again by itself.
    drop.addEventListener('pointerenter', reopen);
    drop.addEventListener('focusout', (event) => { if (!drop.contains(event.relatedTarget)) reopen(); });
  }

  // ------------------------------------------------------------ a refused autoplay
  // An iPhone in Low Power Mode (and some data savers) refuses every film that starts by itself, on
  // every site: play() fails with NotAllowedError. That is not the visitor's choice, so their first tap
  // anywhere on the page starts the refused films (a tap is a gesture, and a gesture may play; a scroll
  // is not one and cannot). The play/pause buttons are left to their own handlers.
  const refused = new Set();
  const isRefusal = (error) => Boolean(error) && error.name === 'NotAllowedError';
  const onGesture = (event) => {
    if (!refused.size) return;
    if (event.target && event.target.closest && event.target.closest('.round-pause, [data-films-toggle]')) return;
    const again = [...refused];
    refused.clear();
    again.forEach((retry) => retry());
  };
  ['touchend', 'click', 'keydown'].forEach((type) => document.addEventListener(type, onGesture, { capture: true, passive: true }));

  // ------------------------------------------------------------ hero film
  // The film starts by itself, as early as the browser can (the page gives it `autoplay` and its two
  // <source>, portrait and landscape; the script right after it takes the autoplay away with reduced
  // motion or data saving, and fades it in on its first frame — src/templates/pages.mjs, filmGate).
  // This adds the button, the retries and the switch when the phone turns.
  const video = document.querySelector('.hero__video');
  const pause = document.querySelector('.hero__pause');
  const saveData = navigator.connection && navigator.connection.saveData;
  if (video && pause) {
    const portrait = window.matchMedia('(orientation: portrait)');
    const sourceFor = () => (portrait.matches ? video.dataset.portrait : video.dataset.landscape);
    const pathOf = (url) => { try { return new URL(url, location.href).pathname; } catch (e) { return ''; } };
    // Only the visitor decides to stop the film. A play() refused by a hidden tab is retried when the
    // page is visible again; reduced motion and data saving wait for the button.
    let userPaused = !motionOK || Boolean(saveData);

    // REFUSED BY THE PHONE (an iPhone in Low Power Mode, or with «Auto-Play Video Previews» off,
    // refuses every film that starts by itself, on every site): Safari still plays the same MP4 as an
    // IMAGE — an <img>, silent and looping, which Low Power Mode leaves alone and the «Animated
    // Images» setting still stops (WebKit's ImageDecoderAVFObjC; Ana, 6 Oct 2026). A browser that
    // cannot (only Safari can) fails it, and then the first tap anywhere starts the film.
    let moving = null;
    const showMoving = () => {
      if (moving || userPaused) return;
      const img = document.createElement('img');
      img.className = 'hero__moving';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.decoding = 'async';
      img.addEventListener('error', () => {
        img.remove();
        if (moving !== img) return;
        moving = null;
        showState(false);
        if (!userPaused) refused.add(retry);
      }, { once: true });
      img.src = sourceFor();
      video.after(img);
      moving = img;
      showState(true);
    };
    const hideMoving = () => { if (moving) { moving.remove(); moving = null; } };

    const play = () => {
      if (document.hidden) return;
      const p = video.play();
      if (p && p.catch) {
        p.catch((error) => {
          if (isRefusal(error) && !userPaused) { showMoving(); return; }
          if (!moving) showState(false);
        });
      }
    };
    const retry = () => { if (!userPaused) play(); };
    // The film for the way the phone is held (a browser that ignores <source media> took the first).
    const fitSource = () => {
      const want = sourceFor();
      if (!video.currentSrc || pathOf(video.currentSrc) === pathOf(want)) return;
      const t = video.currentTime || 0;
      if (moving) moving.src = want;
      video.src = want;
      video.addEventListener('loadedmetadata', () => { if (t) video.currentTime = t; }, { once: true });
      if (!userPaused) play();
    };
    const label = pause.querySelector('.round-pause__label');
    const showState = (playing) => {
      pause.dataset.state = playing ? 'playing' : 'paused';
      label.textContent = playing ? say.pauseVideo : say.playVideo;
      pause.title = label.textContent;
    };
    video.addEventListener('playing', () => { hideMoving(); video.classList.add('is-playing'); showState(true); });
    video.addEventListener('pause', () => { if (!moving) showState(false); });
    pause.addEventListener('click', () => {
      refused.delete(retry);   // the button decided; a later tap elsewhere must not undo it
      if (pause.dataset.state === 'playing') {
        userPaused = true;
        hideMoving();   // the photograph again (an image cannot be paused)
        video.pause();
        showState(false);
      } else {
        userPaused = false;
        fitSource();
        play();
      }
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !userPaused && video.paused) play(); });
    portrait.addEventListener('change', fitSource);
    video.addEventListener('loadstart', fitSource, { once: true });
    pause.hidden = false;
    // The film is about to start by itself (or already has): the button says «pause» from the first
    // moment, and turns to «play» only if it does not start. A «play» shown while the film was still
    // loading on a phone read as «tap to start» (Ana, 4 Oct 2026).
    if (!userPaused) {
      if (!video.paused && video.readyState > 2) video.classList.add('is-playing');
      showState(true);
      fitSource();
      play();
    } else {
      video.pause();
      showState(false);
    }
  }

  // ------------------------------------------------------------ short films (gallery, enquiry page)
  // Each film loads and plays only while it is on screen, and stops when it leaves.
  // Each group has one button that pauses its films (moving pictures need a way to stop, WCAG 2.2.2).
  // With reduced motion or data saving they stay as photographs until the visitor asks.
  document.querySelectorAll('[data-films]').forEach((group) => {
    const films = [...group.querySelectorAll('video[data-src]')];
    const button = group.querySelector('[data-films-toggle]');
    if (!films.length || !button || !('IntersectionObserver' in window)) return;
    const label = button.querySelector('[data-films-label]');
    const words = films.length > 1 ? [say.playVideos, say.pauseVideos] : [say.playVideo, say.pauseVideo];
    let paused = !motionOK || Boolean(saveData);
    const onScreen = new Set();
    const showState = () => {
      button.dataset.state = paused ? 'paused' : 'playing';
      label.textContent = words[paused ? 0 : 1];
      if (button.dataset.filmsToggle === 'icon') button.title = label.textContent;
    };
    // Refused (Low Power Mode): the button says «play», truthfully, until the first tap starts them.
    const resume = () => {
      paused = false;
      showState();
      onScreen.forEach(start);
    };
    const start = (film) => {
      if (paused || document.hidden) return;
      if (!film.getAttribute('src')) film.src = film.dataset.src;
      const p = film.play();
      if (p && p.catch) {
        p.catch((error) => {
          if (!isRefusal(error) || paused) return;
          paused = true;
          showState();
          refused.add(resume);
        });
      }
    };
    films.forEach((film) => film.addEventListener('playing', () => film.classList.add('is-playing')));
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onScreen.add(entry.target);
          start(entry.target);
        } else {
          onScreen.delete(entry.target);
          entry.target.pause();
        }
      });
    }, { threshold: 0.2 });
    films.forEach((film) => watch.observe(film));
    button.addEventListener('click', () => {
      refused.delete(resume);   // the button decided; a later tap elsewhere must not undo it
      paused = !paused;
      showState();
      if (paused) films.forEach((film) => film.pause());
      else onScreen.forEach(start);
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) onScreen.forEach(start); });
    showState();
    button.hidden = false;
  });

  // ------------------------------------------------------------ reveals
  const revealables = document.querySelectorAll('[data-reveal]');
  if (motionOK && 'IntersectionObserver' in window && revealables.length) {
    const inView = (el) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.92 && r.bottom > 0;
    };
    revealables.forEach((el) => { if (inView(el)) el.classList.add('is-in'); });
    root.classList.add('reveal-on');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealables.forEach((el) => { if (!el.classList.contains('is-in')) io.observe(el); });
  }

  // ------------------------------------------------------------ forms
  const MESSAGES = {
    enquiry: { title: say.enquiryTitle, text: say.enquiryText },
    review: { title: say.reviewTitle, text: say.reviewText },
  };
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function errorFor(field) {
    if (field.type === 'checkbox') return field.required && !field.checked ? say.tick : '';
    const value = field.value.trim();
    if (field.required && !value) return field.tagName === 'SELECT' ? say.choose : say.fill;
    if (value && field.type === 'email' && !EMAIL.test(value)) return say.email;
    if (value && field.minLength > 0 && value.length < field.minLength) return say.minLength.replace('{n}', field.minLength);
    if (value && field.type === 'number' && field.min && Number(value) < Number(field.min)) return say.min.replace('{n}', field.min);
    return '';
  }

  function showError(field, message) {
    const box = document.getElementById(`${field.id}-error`);
    const hint = document.getElementById(`${field.id}-hint`);
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', [hint && hint.id, box && box.id].filter(Boolean).join(' '));
      if (box) { box.textContent = message; box.hidden = false; }
    } else {
      field.removeAttribute('aria-invalid');
      if (hint) field.setAttribute('aria-describedby', hint.id); else field.removeAttribute('aria-describedby');
      if (box) { box.textContent = ''; box.hidden = true; }
    }
  }

  // When the page opened: a form sent within seconds of it was not typed by a person (the Worker
  // drops it). Sent along with the page's language, so Ana knows which language to answer in.
  const opened = Date.now();
  document.querySelectorAll('form[data-kind]').forEach((form) => {
    const kind = form.dataset.kind;
    const status = form.querySelector('.form__status');
    const fields = [...form.querySelectorAll('input, select, textarea')].filter((f) => f.name !== 'website');

    // ?experience=marriage-proposal preselects the experience
    const wantedExperience = new URLSearchParams(location.search).get('experience');
    const select = form.querySelector('select[name="experience"]');
    if (select && wantedExperience && [...select.options].some((o) => o.value === wantedExperience)) select.value = wantedExperience;

    fields.forEach((field) => {
      field.addEventListener(field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'blur', () => {
        if (field.getAttribute('aria-invalid') === 'true' || field.value) showError(field, errorFor(field));
      });
      // An error goes as soon as the answer is right, while typing: left for the blur, it went as the
      // finger came down on «Send», the button moved up and the tap missed it.
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true' && !errorFor(field)) showError(field, '');
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      let first = null;
      fields.forEach((field) => {
        const message = errorFor(field);
        showError(field, message);
        if (message && !first) first = field;
      });
      if (first) {
        status.textContent = say.attention;
        first.focus();
        return;
      }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        status.textContent = say.notConnected;
        return;
      }
      const button = form.querySelector('button[type="submit"]');
      button.setAttribute('aria-busy', 'true');
      status.textContent = say.sending;
      const data = { ...Object.fromEntries(new FormData(form).entries()), lang: TEXT[root.lang.split('-')[0]] ? root.lang.split('-')[0] : 'en', t: Date.now() - opened };
      try {
        const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (response.status === 429) {
          button.removeAttribute('aria-busy');
          status.textContent = say.wait;
          return;
        }
        if (response.status === 400) {
          // the Worker names the fields it refused (the same checks as here, and a few more)
          const answer = await response.json().catch(() => ({}));
          const named = fields.filter((f) => (answer.campos || []).includes(f.name));
          if (named.length) {
            named.forEach((f) => showError(f, errorFor(f) || say.check));
            button.removeAttribute('aria-busy');
            status.textContent = say.attention;
            named[0].focus();
            return;
          }
        }
        if (!response.ok) throw new Error(String(response.status));
        const done = document.createElement('div');
        done.className = 'form-done';
        const h = document.createElement('h2');
        h.className = 'display';
        h.tabIndex = -1;
        h.textContent = MESSAGES[kind].title;
        const p = document.createElement('p');
        p.textContent = MESSAGES[kind].text;
        done.append(h, p);
        form.replaceWith(done);
        h.focus();
      } catch {
        button.removeAttribute('aria-busy');
        status.textContent = say.failed;
      }
    });
  });
})();

/* ——— assinatura-r-digital 1.5.0: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari vê-se a página até ao fundo do ecrã; por baixo do fim dela, só a cor de fundo da página: a faixa parecia cortada.
   Ao chegar devagar, o fundo da página passa a ser o da faixa, e a cor de sempre fica por cima dele, numa imagem lisa: à vista não muda nada, e por baixo
   da faixa a cor segue. Mas o Safari mostra o fundo em tudo o que ainda não pintou, e mudá-lo obriga-o a pintar tudo: num impulso, o ecrã ficava escuro 0,1 s.
   Por isso, num impulso até ao fim, e com a página parada nele, a cor vem de uma tira fixa de 12 px, que o Safari estica até ao fundo do ecrã.
   Nos outros programas do iPhone, e com ele deitado, em que os lados também mostram o fundo, há só a tira, que entra quando a faixa a tapa. Por baixo da
   faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, body = document.body, faixa = document.querySelector('.assinatura-rd'), rodape, safari, tira, cauda, cimo, pagina = '', escrito, fechada = false, posta = false, dentro = false,
    suja = false, olhou = -1e3, prazo = 0, vez, desce = false, calmo = true, pressa = 0, sobe = 0, toques, andou, dedo, passos = [[0, 0]], seguidas = 0, impulso = 0, partida = 0, tocou = 0, entrada = 0, vem, calma,
    capa, menu, corDoMenu, atento, quadro, espera;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return diz(rodape, 'assinatura-rd-rodape'); // no iPhone é o ver() que a põe
  safari = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor de um elemento tal como se vê: o véu dele por cima do que tiver atrás
  function cor(e) {
    var soma = [0, 0, 0], falta = 1, c, n, k, i;
    for (; falta > .001; e = e && e.parentElement) {
      c = e === body && pagina || (e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)');
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // o que está preso a uma altura do ecrã, de lado a lado: é a meio dela que o Safari lê
  function largo(e) { return e.offsetWidth >= innerWidth * .9; }
  function preso(e) { return largo(e) && /fixed|sticky/.test(getComputedStyle(e).position); }
  function presoEm(y) { for (var e = document.elementFromPoint(innerWidth / 2, y); e; e = e.parentElement) if (e !== tira && preso(e)) return e; }
  // A faixa da hora é ele que a pinta, com a cor do que estiver preso no cimo. Mas se essa cor for meio transparente, ou se houver desfoque, entra nela a do
  // fundo da página: enquanto essa for a da faixa, uma peça que não se vê, por cima do cabeçalho, dá-lhe a cor que lá estava. Por baixo de um menu aberto, não.
  // Num cabeçalho sem cor nenhuma ele não a pinta (vê-se a página a passar), e a peça não entra
  function doCimo() {
    var e = document.elementFromPoint(innerWidth / 2, 4), z = 'auto', turva, c, s;
    if (!presoEm(4)) e = [].find.call(document.querySelectorAll('header'), function (h) { var r = h.getBoundingClientRect(); return preso(h) && r.top < 4 && r.bottom > 4; }); // não se deixa tocar
    for (;; e = e.parentElement) {
      if (!e || e === body) return;
      s = getComputedStyle(e);
      if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') turva = true;
      else if (!c && largo(e) && !/, 0\)$/.test(s.backgroundColor)) c = e;
      if ((turva || c) && preso(e)) break;
    }
    if (!turva && /^rgb\(/.test(getComputedStyle(c).backgroundColor)) return;
    cimo.style.backgroundColor = cor(turva ? body : c);
    for (; e; e = e.parentElement) if ((s = getComputedStyle(e).zIndex) !== 'auto') z = s;
    cimo.style.zIndex = z; cimo.style.display = 'block';
  }
  // Por baixo do fim da página o Safari mostra a cor do <body> por cima da do <html>, e às imagens não liga: por isso a cor de sempre passa a imagem, no
  // <html>, que fica atrás de tudo
  function fundo(c) {
    var i = getComputedStyle(html).backgroundImage, d = c && cor(body), h = html.style, b = body.style;
    if (!c === !pagina || c && !d) return;
    cimo.style.display = 'none';
    if (c) { doCimo(); escrito = [h.backgroundColor, h.backgroundImage, b.backgroundColor]; }
    pagina = d;
    h.backgroundColor = c || escrito[0]; b.backgroundColor = c ? 'transparent' : escrito[2];
    h.backgroundImage = c ? (i === 'none' ? '' : i + ', ') + 'linear-gradient(' + d + ', ' + d + ')' : escrito[1];
  }
  // A tira entra na página e sai dela (display), e não só da vista: o Safari só torna a ler o que está fixo na borda de baixo quando uma peça fixa entra ou sai
  function por(c) {
    tira.style.display = 'none';
    if (!c) return;
    tira.getBoundingClientRect(); tira.style.backgroundColor = c; tira.style.display = 'block';
  }
  function presa() { return !!presoEm(innerHeight - 4); }
  // Uma barra de compra ou um aviso que saem a deslizar continuam a existir, e o Safari guardava a cor deles por trás da barra dele. Com o sítio livre, e fora
  // do ressalto (onde não lê), a tira entra um instante com a cor do que lá está a passar e sai: ele larga a cor, e torna a ver-se a página. Se ela for a
  // caminho do fim num impulso, espera: a tira vai entrar para ficar, e faz o mesmo
  function larga() {
    cancelAnimationFrame(vez); if (!posta) por(''); prazo = performance.now() + 2000;
    vez = requestAnimationFrame(function tenta() {
      if (!dentro || posta) return;
      if (presa() || pressa > 4 && entrada < 1 / 0 || scrollY > html.scrollHeight - innerHeight + .5) { if (performance.now() < prazo) vez = requestAnimationFrame(tenta); return; }
      por(cor([faixa, rodape].filter(function (e) { return e.getBoundingClientRect().top < innerHeight + 30; })[0] || body));
      vez = requestAnimationFrame(function () { if (posta) return; por(''); suja = presa(); if (suja) vez = requestAnimationFrame(tenta); });
    });
  }
  // De pé, no Safari, de onde vem a cor: 1 do fundo da página, 2 da tira, 0 de lado nenhum. Até 4 px por ms é o fundo, que só muda com o rodapé a entrar (ou
  // um pouco antes, se ele for baixo): o que aparece por pintar enquanto o Safari pinta tudo outra vez já é o rodapé, e não a página clara
  function sitio(falta, vista, ressalta) {
    var ja = posta ? 2 : pagina ? 1 : 0, livre = scrollY > 0 || !scrollY && (calmo || desce); // em cima, ao puxar a página para baixo, também se vê o fundo
    if (ressalta) return ja || 1; // aqui o Safari não lê a tira: não se troca nada
    if (calmo) return falta > 160 ? 0 : falta > 1 && livre ? 1 : 2;
    if (desce) return ja || (pressa > 4 ? performance.now() > entrada ? 2 : 0 : vista || falta < pressa * 150 + 130 ? 1 : 0);
    // a subir devagar, já é o fundo; num impulso, é a tira até o fim da página sair de trás da barra
    return !ja || falta > 160 ? 0 : livre && sobe < (posta ? .5 : 2) ? 1 : falta < 120 ? 2 : 0;
  }
  function ver() {
    var f = faixa.getBoundingClientRect(), topo = rodape.getBoundingClientRect().top, alto = html.scrollHeight, dePe = safari && innerHeight > innerWidth, t = performance.now(), tapada = f.top <= innerHeight - 11.5, c,
      fecha = f.bottom + scrollY >= alto - 1 && f.width >= html.clientWidth - 1, // a faixa tem de fechar a página, de lado a lado
      lugar = !fecha ? 0 : dePe ? sitio(f.bottom - innerHeight, topo - pressa * 40 < innerHeight, scrollY > alto - innerHeight + .5) : tapada ? 2 : 0, quer = lugar > 1,
      entra = dePe && quer || topo - pressa * 120 < innerHeight && (dentro || !dePe || pressa <= 4 || entrada === 1 / 0); // com a tira a caminho, é quando ela entrar
    if (safari && !suja && (entra !== dentro || t - olhou > 250)) { olhou = t; suja = presa(); }
    if (entra !== dentro) { // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      html.classList.toggle('assinatura-rd-rodape', dentro = entra);
      if (suja && entra) larga();
    }
    c = fecha ? cor(faixa) : '';
    fundo(lugar === 1 ? c : '');
    if (fecha !== fechada || quer !== posta) { cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; } // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    fechada = fecha;
    if (quer === posta) return;
    posta = quer; por(quer ? c : '');
    if (safari && !quer) { suja = presa(); if (suja && dentro) larga(); }
  }
  function peca(nome, onde) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); e.style.display = 'none'; return onde.appendChild(e); }
  tira = peca('tira', faixa); cauda = peca('cauda', faixa); cimo = peca('cimo', body);
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Num impulso forte, o Safari só diz por onde vai a página de 100 em 100 ms, ou menos vezes ainda: a primeira notícia já vinha do fim. Por isso conta-se com a
  // pressa e faz-se a conta às horas: um impulso a tantos px por ms ainda anda 499 vezes isso, sempre a abrandar. A tira entra com o rodapé, mas nunca mais de
  // 0,2 s nem menos de 0,11 s antes de a página chegar ao fim. Se afinal ela parar antes, volta tudo atrás; acabado de largar o dedo espera-se mais, que com o
  // telemóvel ocupado ela pode demorar a mexer-se
  function corre(v, largou) {
    var t = performance.now(), x, fim;
    function hora(d) { return d <= 0 ? t : d < x ? t + Math.log(x / (x - d)) * 499 : 1 / 0; } // a que horas já terá andado d px
    calmo = false; pressa = Math.max(0, Math.min(v, 12)); sobe = Math.max(0, -v); x = pressa * 499; fim = hora(faixa.getBoundingClientRect().bottom - innerHeight);
    entrada = Math.max(fim - 200, Math.min(fim - 110, hora(rodape.getBoundingClientRect().top - innerHeight)));
    ver(); clearTimeout(vem); clearTimeout(calma);
    if (entrada > t && entrada < t + 300) vem = setTimeout(ver, entrada - t + 5); // mais do que isto sem notícias é a página que ainda não arrancou
    calma = setTimeout(function () { clearTimeout(vem); calmo = true; pressa = sobe = 0; ver(); }, Math.abs(v) > 1 ? largou ? 1000 : 400 : 200);
  }
  // Sem dedo há pouco tempo, é a própria página que anda: ao deslizar, com um link do menu, avisa a cada desenho; um salto de uma vez só não tem pressa.
  // A pressa mede-se em 60 ms, ou na última notícia se vier de mais longe: entre duas seguidas, um atraso do telemóvel fazia-a parecer metade, ou o dobro.
  // Depois de um impulso do dedo há uma conta mais segura, que não depende das horas: por cada 499 px andados perdeu 1 px por ms. Vale a maior das duas
  addEventListener('scroll', function () {
    var t = performance.now(), u = passos[passos.length - 1], d = scrollY - u[1], w = impulso - (scrollY - partida) / 499, a, v;
    passos = passos.filter(function (x) { return x === u || t - x[0] < 60 && (u[1] - x[1]) * d > 0; }).concat([[t, scrollY]]);
    a = passos[0]; v = (scrollY - a[1]) / Math.max(16, Math.min(t - a[0], calmo ? 100 : 400)); // parada, não se sabe quando arrancou
    if (d && !toques && u[1] >= 0 && u[1] <= html.scrollHeight - innerHeight) desce = d > 0; // o regresso de um ressalto não conta
    if (!toques && t - Math.max(u[0], tocou) > 1500) dedo = false;
    seguidas = t - u[0] < 40 ? seguidas + 1 : 0;
    if (d && (dedo || seguidas > 1)) corre(w * impulso > 0 && w / v > 1 ? w : v); else ver();
  }, { passive: true });
  if (safari) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var y = i < 2 ? e.touches[0].clientY : 0, d, a; // o clientY, que é a posição do dedo no ecrã: o pageY e o screenY andam com a página
      if (i < 1) { toques = []; andou = false; dedo = true; impulso = 0; }
      if (i < 2) {
        toques = (toques || []).concat([[e.timeStamp, y]]).slice(-6); d = toques[0][1] - y;
        if (Math.abs(d) <= 10) return; // um dedo a tremer
        andou = true; desce = d > 0;
      }
      a = (toques || []).filter(function (x) { return e.timeStamp - x[0] < 100; }); if (i > 1) toques = null; tocou = performance.now(); partida = scrollY;
      dedo = i < 2 || i < 3 && andou; // um toque num link não é impulso: o salto que se segue é da própria página
      impulso = dedo && a[1] ? (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]) : 0;
      if (andou) corre(impulso, i > 1);
    }, { passive: true });
  });
  // Um menu que vai de cima a baixo do ecrã fica com a cor que o Safari já tiver para a borda de baixo, em vez de lhe dar a dele: aberto no fim da página, ficava
  // por baixo dele uma barra da cor da faixa. E se só mudar de sítio ou de opacidade, sem entrar na página nem sair dela, o Safari nem torna a ler. Por isso,
  // depois de cada toque olha-se para a borda e, no desenho em que o menu lá chega, entra por cima dele uma peça da cor dele, que não se vê nem se deixa tocar:
  // a essa o Safari lê-a sempre. Quando o menu já não se vê, a peça sai, e ele torna a ler o que lá estava.
  // O visto() diz se um menu chega à borda, a meio dela, e se tem mais do que tanto de opacidade. O elementFromPoint não chega para isso: num <dialog>, também dá
  // com o véu que ele põe à volta, e não dá com um menu que, ao fechar, já não se deixa tocar
  function visto(e, tanto) {
    var r = e.getBoundingClientRect(), s = getComputedStyle(e), x = innerWidth / 2, y = innerHeight - 4;
    if (r.left > x || r.right < x || r.top > y || r.bottom < y || s.visibility !== 'visible') return;
    if (s.clipPath !== 'none' && s.pointerEvents !== 'none' && !e.contains(document.elementFromPoint(x, y))) return; // um que se feche em círculo larga a borda antes de sair
    for (y = 1; e; e = e.parentElement) y *= getComputedStyle(e).opacity;
    return y > tanto;
  }
  function alto(e) { return e.offsetHeight > innerHeight * .8; }
  function tapa() {
    for (var e = document.elementFromPoint(innerWidth / 2, innerHeight - 4), c, s; e; e = e.parentElement) {
      s = getComputedStyle(e);
      if (!c && e.offsetWidth > innerWidth / 2 && /^rgb\(|^color\([^/]+$|[,/] 0?\.9\d*\)$/.test(s.backgroundColor)) c = e; // um véu, que deixa ver a página, não conta
      // preso ao ecrã, ou pendurado de um cabeçalho que o está; uma secção que pare a meio da página (sticky, da altura do ecrã) não é um menu
      if (c && (s.position === 'fixed' || s.position === 'sticky' && !alto(e) && alto(c))) return (alto(e) || alto(c)) && visto(c, .5) && { menu: c, cor: cor(c) };
    }
  }
  // Por cima de um <dialog> só fica o que está dentro dele (um popover também ficaria, mas o Safari não o lê). O estilo vai aqui, para o do menu não lhe chegar
  function cobre(c) {
    corDoMenu = c;
    if (capa) capa.remove();
    if (!c) return;
    capa = peca('capa', menu.closest('dialog') || body);
    capa.style.cssText = ['all:initial', 'position:fixed', 'inset:auto 0 0', 'z-index:2147483647', 'height:12px', 'pointer-events:none', '-webkit-background-clip:text', 'background-clip:text', 'background-color:' + c, ''].join('!important;');
  }
  function olha() {
    var t = tapa();
    if (t && t.cor) { if (t.menu !== menu || t.cor !== corDoMenu) { menu = t.menu; cobre(t.cor); } } else if (menu && !visto(menu, .05)) { menu = null; cobre(''); }
    clearTimeout(espera); cancelAnimationFrame(quadro);
    if (performance.now() < atento) quadro = requestAnimationFrame(olha); else if (menu) espera = setTimeout(olha, 150); // com ele aberto, para o caso de se fechar sem um toque
  }
  if (safari) addEventListener('click', function () { atento = performance.now() + 1500; cancelAnimationFrame(quadro); quadro = requestAnimationFrame(olha); }, true);
  // acabou de sair o que estava fixo por cima: o Safari tem de tornar a ler
  addEventListener('transitionend', function (e) {
    var q = e.target;
    if (q.nodeType !== 1 || getComputedStyle(q).position !== 'fixed') return;
    if (posta) por(cor(faixa));
    else if (safari && q.offsetWidth >= innerWidth * .9 && q.getBoundingClientRect().top > innerHeight / 2) { suja = true; larga(); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */
