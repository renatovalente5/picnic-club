// Every page of the site. Each function returns { path, title, description, image, body, ... }.
// `path` is the English address; the build gives the Portuguese page its own (src/templates/i18n.mjs).
import { html, raw, attrs } from './html.mjs';
import { picture, arrowLink, paragraphs, whatsappHref, phone, areasLine, icon, shareImage, logoShareImage, organisation, website, schemaGraph, experienceHref } from './components.mjs';
import { LOCALE, localize, place, t } from './i18n.mjs';
import { ralHtml, FRASE_FOTOGRAFIAS, FRASE_PAGINA_META, LIVRO_URL } from '../../legal-comum/index.mjs';

// What the forms send: the same values in every language, only the words shown change.
const EXPERIENCE_CODES = ['luxury-picnic', 'marriage-proposal', 'elopement-wedding', 'private-event', 'bespoke-experience'];
const SOURCES = ['instagram', 'google', 'nit', 'friend', 'hotel', 'other'];
const experienceOptions = (ctx) => EXPERIENCE_CODES.map((value) => ({ value, label: t(ctx, `exp.${value}`) }));
const experienceLabel = (ctx, code) => (EXPERIENCE_CODES.includes(code) ? t(ctx, `exp.${code}`) : '');

// ---------------------------------------------------------------- shared sections

function pageHero(ctx, { photo, eyebrow, title, lead, id = 'page-title', portrait = false }) {
  // a portrait's words go on the side the person is not: the photo's focus point says where she is
  const onLeft = portrait && parseFloat((ctx.images[photo]?.focus || '50%').split(' ')[0]) < 50;
  const classes = ['page-hero', portrait && 'page-hero--portrait', onLeft && 'page-hero--words-right'].filter(Boolean).join(' ');
  return html`<section class="${classes}" aria-labelledby="${id}">
  <div class="page-hero__media">${picture(ctx, photo, { eager: true, sizes: '100vw' })}</div>
  <div class="page-hero__veil"></div>
  <div class="page-hero__content wrap">
    <h1 class="display page-hero__title" id="${id}">${title}</h1>
    ${lead ? html`<p class="page-hero__lead">${lead}</p>` : ''}
  </div>
</section>`;
}

/** The latest article about Picnic Club: its outlet and date, the article, and the way to all of them on the Press page. */
function pressFeature(ctx, label = t(ctx, 'press.interviews')) {
  const items = [...ctx.content.press.items].sort((a, b) => b.date.localeCompare(a.date));
  const a = items[0];
  if (!a) return '';
  return html`<section class="press-feature" aria-labelledby="press-feature-title">
  <div class="wrap press-feature__inner">
    <h2 class="eyebrow" id="press-feature-title">${label}</h2>
    <p class="press-feature__outlet"><a href="${a.url}"${attrs({ hreflang: a.language || false })}>${a.outlet.split(' — ')[0]}<span class="visually-hidden">: ${t(ctx, 'press.readArticle')}${a.language === 'pt' ? t(ctx, 'press.inPortuguese') : ''}</span></a></p>
    <p class="press-feature__date"><time datetime="${a.date}">${formatDate(ctx, a.date)}</time></p>
    <p class="press-feature__links"><a class="link-arrow" href="${localize(ctx, '/press/')}">${t(ctx, 'press.allInterviews')}<span aria-hidden="true">&nbsp;→</span></a></p>
  </div>
</section>`;
}

/** One review given the stage: large and centred, on cream, with the way to all of them. */
function reviewFeature(ctx, review) {
  const meta = [experienceLabel(ctx, review.experience), review.location && place(ctx, review.location)].filter(Boolean).join(' · ');
  return html`<section class="review-feature" aria-labelledby="review-feature-title">
  <div class="wrap review-feature__inner">
    <h2 class="eyebrow" id="review-feature-title">${t(ctx, 'reviews.kindWords')}</h2>
    <figure class="review-feature__quote">
      ${review.example ? html`<p class="review__example">${t(ctx, 'reviews.example')}</p>` : ''}
      <span class="quote__mark" aria-hidden="true">“</span>
      <blockquote${reviewLang(ctx, review)}><p>${review.text}</p></blockquote>
      <figcaption><span class="quote__names">${review.example ? t(ctx, 'reviews.exampleNames') : review.names}</span>${meta ? html`<span>${meta}</span>` : ''}</figcaption>
    </figure>
    <a class="link-arrow" href="${localize(ctx, '/reviews/')}">${t(ctx, 'reviews.readAll')}<span aria-hidden="true">&nbsp;→</span></a>
  </div>
</section>`;
}

/** A review keeps the words its client wrote: marked with their language when it is not the page's. */
function reviewLang(ctx, review) {
  const lang = review.language || 'en';
  return lang === ctx.lang ? '' : attrs({ lang: LOCALE[lang] ? LOCALE[lang].html : lang });
}

function locationsList(ctx) {
  return html`<ul class="places">${ctx.site.areas.map((a) => html`<li>${place(ctx, a)}</li>`)}</ul>`;
}

// ---------------------------------------------------------------- home

/**
 * The gallery wall: photographs and short silent films, laid out in four columns in reading
 * order (item 1 tops the first column, item 2 the second…). On a phone the first two rows show.
 * A film is its poster (a real <picture>, with the alt text) and a <video> that site.js fills
 * and plays only while it is on screen.
 */
function moments(ctx, g) {
  const columns = [[], [], [], []];
  g.items.forEach((item, i) => columns[i % 4].push({ ...item, extra: i >= 8 }));
  const sizes = '(min-width: 900px) 23vw, (min-width: 700px) 31vw, 47vw';
  const tile = (item) => {
    const extra = attrs({ 'data-extra': item.extra ? '' : false });
    if (!item.film) return html`<figure class="moment"${extra}>${picture(ctx, item.photo, { sizes })}</figure>`;
    return html`<figure class="moment moment--film"${extra}>${picture(ctx, `${item.film}-poster`, { sizes, alt: item.alt })}<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="/assets/video/${item.film}.mp4"></video></figure>`;
  };
  return html`<section class="moments" aria-labelledby="moments-title" data-films>
  <div class="wrap moments__head">
    <div>
      <p class="eyebrow moments__eyebrow">${g.eyebrow}</p>
      <h2 class="display" id="moments-title">${g.title}</h2>
    </div>
    <div class="moments__aside">
      <p>${g.text}</p>
      <p class="moments__actions">${arrowLink(ctx, g.link)}<button class="moments__pause" type="button" hidden data-state="paused" data-films-toggle><span class="moments__pause-icon" aria-hidden="true"></span><span class="moments__pause-label" data-films-label>${t(ctx, 'films.play')}</span></button></p>
    </div>
  </div>
  <div class="wrap moments__wall">${columns.map((col) => html`<div class="moments__col" data-reveal>${col.map(tile)}</div>`)}</div>
</section>`;
}

/** The home page shows three reviews side by side, a featured one first. */
function homeReviews(items) {
  const first = items.find((r) => r.featured) || items[0];
  if (!first) return [];
  return [first, ...items.filter((r) => r !== first).slice(0, 2)];
}

function quote(ctx, review) {
  const meta = [experienceLabel(ctx, review.experience), review.location && place(ctx, review.location)].filter(Boolean).join(' · ');
  return html`<figure class="quote">
  <div class="quote__top"><span class="quote__mark" aria-hidden="true">“</span>${review.example ? html`<p class="review__example">${t(ctx, 'reviews.example')}</p>` : ''}</div>
  <blockquote${reviewLang(ctx, review)}><p>${review.text}</p></blockquote>
  <figcaption><span class="quote__names">${review.example ? t(ctx, 'reviews.exampleNames') : review.names}</span>${meta ? html`<span>${meta}</span>` : ''}</figcaption>
</figure>`;
}

function heroPoster(ctx, hero) {
  const pick = (name) => ctx.images[name];
  const p = pick(hero.video.posterPortrait);
  const l = pick(hero.video.posterLandscape);
  ctx.usedImages.add(hero.video.posterPortrait);
  ctx.usedImages.add(hero.video.posterLandscape);
  const set = (name, m, ext) => m.widths.map((w) => `/assets/img/${name}-${m.hash}-${w}.${ext} ${w}w`).join(', ');
  const formats = l.formats || ['avif', 'webp'];
  return html`<picture>
    ${formats.map((ext) => html`<source media="(orientation: portrait)" type="image/${ext}" srcset="${set(hero.video.posterPortrait, p, ext)}" sizes="100vw">`)}
    ${formats.map((ext) => html`<source type="image/${ext}" srcset="${set(hero.video.posterLandscape, l, ext)}" sizes="100vw">`)}
    <img src="/assets/img/${hero.video.posterLandscape}-${l.hash}-1440.webp" width="${l.width}" height="${l.height}" alt="" fetchpriority="high" decoding="async">
  </picture>`;
}

/* THE HERO FILM STARTS BY ITSELF, as early as the browser can: `autoplay` with its <source> in the
 * page (the one for the phone's orientation) is the only way an iPhone starts loading a film before a
 * script asks for it — without the attribute, Safari loads only its first few bytes until play(), and
 * the film waited for every photo and font of the page (4.3 s on a slow 4G phone, 5 Oct 2026). This
 * script, right after the <video>, runs before the film can start: with reduced motion or data saving
 * there is no film by itself (site.js shows «Play video»), and the film fades in on its first frame
 * even if it starts before site.js runs. */
const filmGate = raw(`<script>(function(v){try{v.addEventListener('playing',function(){v.classList.add('is-playing')});if(matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData)){v.removeAttribute('autoplay');v.preload='none'}}catch(e){}})(document.currentScript.previousElementSibling)</script>`);

export function home(ctx) {
  const h = ctx.content.home;
  const experiences = ctx.content.experiences;
  const kind = homeReviews(ctx.content.reviews.items);
  const body = html`
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__media">
    ${heroPoster(ctx, h.hero)}
    <video class="hero__video" autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"
      data-landscape="/assets/video/${h.hero.video.landscape}" data-portrait="/assets/video/${h.hero.video.portrait}">
      <source src="/assets/video/${h.hero.video.portrait}" type="video/mp4" media="(orientation: portrait)">
      <source src="/assets/video/${h.hero.video.landscape}" type="video/mp4">
    </video>
    ${filmGate}
  </div>
  <div class="hero__veil"></div>
  <div class="hero__content">
    <h1 class="display hero__title" id="hero-title">${h.hero.title}</h1>
    <p class="hero__text">${h.hero.text}</p>
    <div class="hero__actions">
      <a class="button button--gold" href="${localize(ctx, h.hero.primary.href)}">${h.hero.primary.label}</a>
      <a class="button button--ghost" href="${localize(ctx, h.hero.secondary.href)}">${h.hero.secondary.label}</a>
    </div>
  </div>
  <button class="round-pause hero__pause" type="button" hidden data-state="paused" title="${t(ctx, 'film.play')}"><span class="round-pause__icon" aria-hidden="true"></span><span class="round-pause__label">${t(ctx, 'film.play')}</span></button>
</section>

<section class="split wrap" aria-labelledby="intro-title">
  <div class="split__text">
    <h2 class="display" id="intro-title">${h.intro.title}</h2>
    <div class="prose">${paragraphs(h.intro.text)}</div>
    <p class="intro-places">${areasLine(ctx)}</p>
    ${arrowLink(ctx, h.intro.link)}
  </div>
  <div class="collage" data-reveal>
    ${h.intro.photos.map((p, i) => html`<figure class="collage__item collage__item--${i + 1}">${picture(ctx, p, { sizes: '(min-width: 900px) 30vw, 60vw' })}</figure>`)}
  </div>
</section>
<section class="experiences" aria-labelledby="experiences-title">
  <div class="wrap">
    <div class="section-head">
      <h2 class="display" id="experiences-title">${h.experiences.title}</h2>
      <div class="section-head__text"><p>${h.experiences.text}</p>${arrowLink(ctx, h.experiences.link)}</div>
    </div>
    <ul class="cards">
      ${experiences.map((e) => html`<li class="card" data-reveal>
        <a class="card__link" href="${experienceHref(ctx, e)}">
          <div class="card__media">${picture(ctx, e.hero, { sizes: '(min-width: 1100px) 23vw, (min-width: 640px) 46vw, 78vw' })}</div>
          <h3 class="display card__title">${e.name}</h3>
          <p class="card__text">${e.short}</p>
          <span class="card__more">${t(ctx, 'home.discover')}<span aria-hidden="true"> →</span></span>
        </a>
      </li>`)}
    </ul>
  </div>
</section>

<section class="philosophy" aria-labelledby="philosophy-title">
  <div class="wrap philosophy__inner">
    <h2 class="display" id="philosophy-title">${h.philosophy.title}</h2>
    <p class="philosophy__lines">${h.philosophy.lines.map((l, i) => html`${i ? raw('<br>') : ''}${l}`)}</p>
    <p class="philosophy__text">${h.philosophy.text}</p>
    ${arrowLink(ctx, h.philosophy.link)}
  </div>
</section>

${moments(ctx, h.gallery)}

${kind.length ? html`<section class="kind-words wrap" aria-labelledby="reviews-title">
  <h2 class="display kind-words__title" id="reviews-title">${h.reviews.title}</h2>
  <p class="kind-words__intro">${h.reviews.text}</p>
  <ul class="kind-words__list">${kind.map((r) => html`<li>${quote(ctx, r)}</li>`)}</ul>
  <p class="kind-words__links">${arrowLink(ctx, h.reviews.link)} <a class="link-arrow" href="${localize(ctx, '/reviews/#write')}">${t(ctx, 'reviews.write')}<span aria-hidden="true">&nbsp;→</span></a></p>
</section>` : ''}

<section class="insta" aria-labelledby="insta-title">
  <div class="wrap">
    <a class="insta__card" href="${ctx.site.instagram.url}">
      <img class="insta__mark" src="/assets/brand/monogram-gold.png" width="600" height="590" alt="" loading="lazy" decoding="async">
      <div class="insta__text">
        <h2 class="eyebrow insta__title" id="insta-title">${h.instagram.title}</h2>
        <span class="insta__handle">${ctx.site.instagram.handle}</span>
      </div>
      <span class="insta__button">${icon('instagram')}${t(ctx, 'home.followInstagram')}</span>
    </a>
  </div>
</section>`;
  return {
    path: '/',
    title: h.seo.title,
    description: h.seo.description,
    image: logoShareImage(ctx),
    hero: true,
    body,
    schema: schemaGraph(website(ctx), organisation(ctx)),
  };
}

// ---------------------------------------------------------------- experiences

export function experiencesIndex(ctx) {
  const list = ctx.content.experiences;
  const body = html`
${pageHero(ctx, { photo: 'proposal-two-sails-sea', eyebrow: 'Picnic Club', title: t(ctx, 'experiences.title'), lead: t(ctx, 'experiences.lead') })}
<section class="wrap intro-text">
  <p class="lead">${t(ctx, 'experiences.intro')}</p>
</section>
${list.map((e, i) => html`<section class="${i % 2 ? 'split split--reverse wrap' : 'split wrap'}" aria-labelledby="exp-${e.id}">
  <div class="split__text">
    <p class="eyebrow">${t(ctx, 'experiences.number', { n: i + 1 })}</p>
    <h2 class="display" id="exp-${e.id}">${e.name}</h2>
    <p class="lead lead--small">${e.statement}</p>
    <div class="prose"><p>${e.short}</p></div>
    <a class="link-arrow" href="${experienceHref(ctx, e)}">${t(ctx, 'experiences.discover', { name: e.name.toLowerCase() })}<span aria-hidden="true">&nbsp;→</span></a>
  </div>
  <figure class="single" data-reveal>${picture(ctx, e.hero, { sizes: '(min-width: 900px) 50vw, 100vw' })}</figure>
</section>`)}
<section class="places-band wrap" aria-labelledby="places-title">
  <h2 class="display" id="places-title">${t(ctx, 'experiences.where')}</h2>
  ${locationsList(ctx)}
  <p>${ctx.site.areasNote}</p>
</section>`;
  return {
    path: '/experiences/',
    title: t(ctx, 'experiences.seoTitle'),
    description: t(ctx, 'experiences.seoDescription'),
    image: logoShareImage(ctx),
    body,
  };
}

export function experiencePage(ctx, e) {
  const related = ctx.content.reviews.items.filter((r) => r.experience === e.formValue);
  const planHref = localize(ctx, `/plan-your-experience/?experience=${e.formValue}`);
  const body = html`
${pageHero(ctx, { photo: e.hero, eyebrow: t(ctx, 'experience.eyebrow'), title: e.name, lead: e.statement })}
<section class="split wrap" aria-labelledby="about-${e.id}">
  <div class="split__text">
    <h2 class="display" id="about-${e.id}">${t(ctx, 'experience.about')}</h2>
    <div class="prose">${paragraphs(e.intro)}</div>
    <a class="button button--dark" href="${planHref}">${t(ctx, 'experience.plan')}</a>
  </div>
  <figure class="single" data-reveal>${picture(ctx, e.gallery[0], { sizes: '(min-width: 900px) 50vw, 100vw' })}</figure>
</section>
${e.options ? html`<section class="options" aria-labelledby="options-${e.id}">
  <div class="wrap">
    <h2 class="display" id="options-${e.id}">${t(ctx, 'experience.options')}</h2>
    <ul class="options__list">${e.options.map((o) => html`<li class="option"><h3 class="display option__name">${o.name}</h3><p>${o.text}</p></li>`)}</ul>
    <p class="options__note">${t(ctx, 'experience.optionsNote')} <a href="${planHref}">${t(ctx, 'experience.optionsAsk')}</a>.</p>
  </div>
</section>` : ''}
<section class="included wrap" aria-labelledby="included-${e.id}">
  <div class="section-head">
    <h2 class="display" id="included-${e.id}">${t(ctx, 'experience.included')}</h2>
    <div class="section-head__text"><p>${t(ctx, 'experience.includedNote')}</p></div>
  </div>
  <ul class="ticks">${e.included.map((i) => html`<li>${i}</li>`)}</ul>
</section>
${e.howItWorks ? html`<section class="steps wrap" aria-labelledby="steps-${e.id}">
  <h2 class="display" id="steps-${e.id}">${t(ctx, 'experience.steps')}</h2>
  <ol class="steps__list" role="list">${e.howItWorks.map((s) => html`<li class="step"><h3 class="step__title">${s.title}</h3><p>${s.text}</p></li>`)}</ol>
</section>` : ''}
<section class="gallery wrap" aria-label="${t(ctx, 'experience.gallery')}">
  <ul class="gallery__grid">${e.gallery.slice(1).map((p, i) => html`<li class="gallery__item gallery__item--${(i % 5) + 1}" data-reveal>${picture(ctx, p, { sizes: '(min-width: 900px) 45vw, 100vw' })}</li>`)}</ul>
</section>
<section class="extras wrap" aria-labelledby="extras-${e.id}">
  <div>
    <h2 class="eyebrow" id="extras-${e.id}">${t(ctx, 'experience.addOns')}</h2>
    <ul class="inline-list">${e.addOns.map((a) => html`<li>${a}</li>`)}</ul>
  </div>
  <div>
    <h2 class="eyebrow">${t(ctx, 'experience.where')}</h2>
    <ul class="inline-list">${e.locations.map((a) => html`<li>${place(ctx, a)}</li>`)}</ul>
    <p class="extras__note">${ctx.site.areasNote}</p>
    ${e.weather ? html`<p class="extras__note">${e.weather}</p>` : ''}
  </div>
</section>
${related.length ? reviewFeature(ctx, related.find((r) => r.featured) || related[0]) : ''}`;
  const url = ctx.site.url + experienceHref(ctx, e);
  // a link preview shows the logo alone (as on every page); the photo stays in the data search engines read
  const photo = shareImage(ctx, e.hero);
  return {
    path: `/experiences/${e.id}/`,
    title: e.seo.title,
    description: e.seo.description,
    image: logoShareImage(ctx),
    body,
    // What the page offers, and where it sits in the site (Google shows the trail in results).
    schema: schemaGraph(
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: e.name,
        serviceType: e.name,
        description: e.seo.description,
        url,
        image: photo.url,
        provider: organisation(ctx),
        areaServed: e.locations.map((name) => ({ '@type': 'Place', name: `${place(ctx, name)}, Portugal` })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Picnic Club', item: ctx.site.url + localize(ctx, '/') },
          { '@type': 'ListItem', position: 2, name: t(ctx, 'experiences.title'), item: ctx.site.url + localize(ctx, '/experiences/') },
          { '@type': 'ListItem', position: 3, name: e.name, item: url },
        ],
      }
    ),
  };
}

// ---------------------------------------------------------------- story, press, reviews

export function story(ctx) {
  const s = ctx.content.story;
  const body = html`
${pageHero(ctx, { photo: s.photos[1], eyebrow: s.eyebrow, title: s.title, lead: s.lead, portrait: true })}
<section class="split wrap" aria-labelledby="story-title">
  <div class="split__text">
    <h2 class="display" id="story-title">${t(ctx, 'story.began')}</h2>
    <div class="prose">${paragraphs(s.story)}</div>
  </div>
  <figure class="single single--story" data-reveal>${picture(ctx, s.photos[0], { sizes: '(min-width: 900px) 34vw, 100vw' })}</figure>
</section>
<section class="quote-band" aria-label="${t(ctx, 'story.inHerWords')}">
  <figure class="wrap">
    <blockquote><p>${s.quote}</p></blockquote>
    <figcaption>${t(ctx, 'story.signature')}</figcaption>
  </figure>
</section>
${pressFeature(ctx)}`;
  return { path: '/our-story/', title: s.seo.title, description: s.seo.description, image: logoShareImage(ctx), body };
}

function formatDate(ctx, iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const month = new Date(Date.UTC(y, m - 1, d || 1)).toLocaleString(LOCALE[ctx.lang].date, { month: 'long', timeZone: 'UTC' });
  if (ctx.lang === 'pt' || ctx.lang === 'es') return d ? `${d} de ${month} de ${y}` : `${month} de ${y}`;
  return d ? `${d} ${month} ${y}` : `${month} ${y}`;
}

export function press(ctx) {
  const p = ctx.content.press;
  const body = html`
<section class="wrap page-head" aria-labelledby="page-title">
  <p class="eyebrow">${t(ctx, 'press.eyebrow')}</p>
  <h1 class="display" id="page-title">${p.title}</h1>
</section>
<section class="wrap press-list" aria-label="${t(ctx, 'press.articles')}">
  <ul>${p.items.map((i) => html`<li class="${i.image ? 'press-entry press-entry--image' : 'press-entry'}">
    ${i.image ? html`<figure class="press-entry__media">${picture(ctx, i.image, { sizes: '(min-width: 900px) 42vw, 100vw' })}</figure>` : ''}
    <div class="press-entry__text">
      <p class="eyebrow">${i.outlet} · <time datetime="${i.date}">${formatDate(ctx, i.date)}</time></p>
      <h2 class="display press-entry__title"${attrs({ lang: i.language && i.language !== ctx.lang ? (LOCALE[i.language] ? LOCALE[i.language].html : i.language) : false })}>${i.title}</h2>
      <p>${i.summary}</p>
      <a class="link-arrow" href="${i.url}" rel="noopener">${t(ctx, 'press.readArticleLink')}${i.language === 'pt' ? t(ctx, 'press.inPortuguese') : ''}<span aria-hidden="true">&nbsp;→</span></a>
    </div>
  </li>`)}</ul>
</section>`;
  const cover = p.items.find((i) => i.image);
  return { path: '/press/', title: p.seo.title, description: p.seo.description, image: logoShareImage(ctx), body };
}

/** A field people never see and never fill (it is off screen and out of the Tab order): a form that
 *  arrives with it filled was sent by a robot, and the panel's Worker drops it without a word. No
 *  third-party check (the site talks to no one else, and needs no cookie banner). */
function trap(ctx) {
  return html`<div class="form__trap" aria-hidden="true"><label for="website">${t(ctx, 'form.trap')}</label><input type="text" id="website" name="website" tabindex="-1" autocomplete="off"></div>`;
}

function field(ctx, { id, label, type = 'text', required = false, autocomplete, hint, options, rows, attrsExtra = {} }) {
  const describedby = hint ? `${id}-hint` : false;
  const common = { id, name: id, required, autocomplete: autocomplete || false, 'aria-describedby': describedby, ...attrsExtra };
  let control;
  if (type === 'select') {
    control = html`<select${attrs(common)}><option value="">${t(ctx, 'form.choose')}</option>${options.map((o) => html`<option value="${o.value ?? o}">${o.label ?? o}</option>`)}</select>`;
  } else if (type === 'textarea') {
    control = html`<textarea${attrs({ ...common, rows: rows || 6 })}></textarea>`;
  } else {
    control = html`<input${attrs({ ...common, type })}>`;
  }
  return html`<div class="field">
  <label for="${id}">${label}${required ? html`<span class="field__req" aria-hidden="true"> *</span>` : html`<span class="field__opt">${t(ctx, 'form.optional')}</span>`}</label>
  ${control}
  ${hint ? html`<p class="field__hint" id="${id}-hint">${hint}</p>` : ''}
  <p class="field__error" id="${id}-error" hidden></p>
</div>`;
}

export function reviews(ctx) {
  const r = ctx.content.reviews;
  const body = html`
<section class="wrap page-head" aria-labelledby="page-title">
  <p class="eyebrow">${t(ctx, 'reviews.eyebrow')}</p>
  <h1 class="display" id="page-title">${r.title}</h1>
  <p class="page-head__lead">${r.intro}</p>
  <a class="link-arrow" href="#write">${t(ctx, 'reviews.write')}<span aria-hidden="true">&nbsp;→</span></a>
</section>
<section class="wrap reviews-list" aria-label="${t(ctx, 'reviews.list')}">
  ${r.items.length ? html`<ul class="reviews-wall">${r.items.map((item) => html`<li>${quote(ctx, item)}</li>`)}</ul>` : html`<p>${t(ctx, 'reviews.none')}</p>`}
</section>
<section class="form-section" id="write" aria-labelledby="write-title">
  <div class="wrap form-layout">
    <div class="form-layout__intro">
      <h2 class="display" id="write-title">${t(ctx, 'reviews.write')}</h2>
      <p>${t(ctx, 'reviews.formIntro')}</p>
      <p class="small">${t(ctx, 'reviews.formEmail')}</p>
    </div>
    <form class="form" id="review-form" data-endpoint="${ctx.site.endpoints.review}" data-kind="review" novalidate>
      <div class="form__grid">
        ${field(ctx, { id: 'names', label: t(ctx, 'reviews.names'), required: true, autocomplete: 'name', hint: t(ctx, 'reviews.namesHint') })}
        ${field(ctx, { id: 'location', label: t(ctx, 'reviews.from'), autocomplete: 'address-level2' })}
        ${field(ctx, { id: 'experience', label: t(ctx, 'reviews.experience'), type: 'select', required: true, options: experienceOptions(ctx) })}
        ${field(ctx, { id: 'when', label: t(ctx, 'reviews.when'), hint: t(ctx, 'reviews.whenHint') })}
        ${field(ctx, { id: 'email', label: t(ctx, 'reviews.email'), type: 'email', required: true, autocomplete: 'email' })}
      </div>
      ${field(ctx, { id: 'text', label: t(ctx, 'reviews.text'), type: 'textarea', required: true, rows: 6, attrsExtra: { minlength: 20, maxlength: 1500 } })}
      <div class="check">
        <input type="checkbox" id="consent" name="consent" required>
        <label for="consent">${t(ctx, 'reviews.consent')} <a href="${localize(ctx, '/privacy/')}">${t(ctx, 'form.privacy')}</a></label>
      </div>
      <p class="field__error" id="consent-error" hidden></p>
      ${trap(ctx)}
      <div class="form__status" role="status" aria-live="polite"></div>
      <button class="button button--dark" type="submit">${t(ctx, 'reviews.send')}</button>
    </form>
  </div>
</section>`;
  return { path: '/reviews/', title: r.seo.title, description: r.seo.description, image: logoShareImage(ctx), body };
}

// ---------------------------------------------------------------- enquiry

export function plan(ctx) {
  const { site } = ctx;
  // the form sends the place as Ana wrote it (in Portuguese) from every language; only the label changes
  const places = [...site.areas.map((a, i) => ({ value: ctx.source.site.areas[i] ?? a, label: place(ctx, a) })), { value: 'elsewhere', label: t(ctx, 'place.elsewhere') }, { value: 'unsure', label: t(ctx, 'place.unsure') }];
  const sources = SOURCES.map((value) => ({ value, label: t(ctx, `source.${value}`) }));
  const body = html`
<section class="plan" aria-labelledby="page-title">
  <div class="wrap plan__layout">
    <div class="plan__aside">
      <div class="plan__film" data-films>
        ${picture(ctx, 'plan-candles-poster', { sizes: '(min-width: 1000px) 36vw, 100vw', eager: true, alt: t(ctx, 'plan.filmAlt') })}
        <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="/assets/video/plan-candles.mp4"></video>
        <button class="round-pause plan__pause" type="button" hidden data-state="paused" data-films-toggle="icon"><span class="round-pause__icon" aria-hidden="true"></span><span class="round-pause__label" data-films-label>${t(ctx, 'film.play')}</span></button>
      </div>
      <div class="contact-card plan__contact">
        <p class="eyebrow">${t(ctx, 'plan.talk')}</p>
        <a class="button button--outline" href="${whatsappHref(site)}">WhatsApp</a>
        <p><a href="mailto:${site.email}">${site.email}</a></p>
        <p>${phone(ctx)}</p>
        <p class="small">${areasLine(ctx)}. ${site.areasNote}</p>
      </div>
    </div>
    <div class="plan__main">
      <div class="plan__head">
        <p class="eyebrow">${t(ctx, 'plan.eyebrow')}</p>
        <h1 class="display" id="page-title">${t(ctx, 'plan.title')}</h1>
        <p class="plan__lead">${t(ctx, 'plan.lead')} ${site.responseTime}</p>
      </div>
      <form class="form" id="enquiry-form" data-endpoint="${site.endpoints.enquiry}" data-kind="enquiry" novalidate>
      <div class="form__grid">
        ${field(ctx, { id: 'name', label: t(ctx, 'plan.name'), required: true, autocomplete: 'name' })}
        ${field(ctx, { id: 'email', label: t(ctx, 'plan.email'), type: 'email', required: true, autocomplete: 'email' })}
        ${field(ctx, { id: 'phone', label: t(ctx, 'plan.phone'), type: 'tel', autocomplete: 'tel' })}
        ${field(ctx, { id: 'experience', label: t(ctx, 'plan.experience'), type: 'select', required: true, options: experienceOptions(ctx) })}
        ${field(ctx, { id: 'date', label: t(ctx, 'plan.date'), type: 'date' })}
        ${field(ctx, { id: 'location', label: t(ctx, 'plan.location'), type: 'select', options: places })}
        ${field(ctx, { id: 'guests', label: t(ctx, 'plan.guests'), type: 'number', attrsExtra: { min: 1, max: 500, inputmode: 'numeric' } })}
        ${field(ctx, { id: 'source', label: t(ctx, 'plan.source'), type: 'select', options: sources })}
      </div>
      ${field(ctx, { id: 'message', label: t(ctx, 'plan.message'), type: 'textarea', required: true, rows: 6, attrsExtra: { maxlength: 3000 } })}
      <p class="small">${t(ctx, 'plan.privacy')} <a href="${localize(ctx, '/privacy/')}">${t(ctx, 'form.privacy')}</a></p>
      ${trap(ctx)}
      <div class="form__status" role="status" aria-live="polite"></div>
      <button class="button button--dark" type="submit">${t(ctx, 'plan.send')}</button>
    </form>
    </div>
  </div>
</section>`;
  return {
    path: '/plan-your-experience/',
    title: t(ctx, 'plan.seoTitle'),
    description: t(ctx, 'plan.seoDescription'),
    image: logoShareImage(ctx),
    body,
  };
}

// ---------------------------------------------------------------- legal

function legalPage(ctx, { path, title, description, sections }) {
  const body = html`
<section class="wrap page-head page-head--legal" aria-labelledby="page-title">
  <p class="eyebrow">${t(ctx, 'legal.eyebrow')}</p>
  <h1 class="display" id="page-title">${title}</h1>
</section>
<article class="wrap legal prose">${sections}</article>`;
  return { path, title: `${title} · Picnic Club`, description, image: logoShareImage(ctx), body };
}

const NIF_LABEL = { en: 'NIF (tax number)', pt: 'NIF', es: 'NIF (número de identificación fiscal)', fr: 'NIF (numéro d’identification fiscale)' };

/**
 * The alternative dispute resolution entities (Lei 144/2015, art. 18.º). Bookings are closed at a
 * distance with clients from the whole country and from abroad, so the list is the national one: the
 * ten centres, each with its website, plus the European Consumer Centres for clients elsewhere in the
 * EU. The centres' names and sites are legal-comum's and the same in every language; only the framing
 * words are translated (src/templates/i18n.mjs, «ral.*»). In Portuguese the library's own words show.
 */
function disputeResolution(ctx) {
  const textos = ctx.lang === 'pt' ? {} : {
    enquadramento: t(ctx, 'ral.intro'),
    supletivoNacional: t(ctx, 'ral.national'),
    lista: t(ctx, 'ral.list'),
    portal: t(ctx, 'ral.portal'),
    cec: t(ctx, 'ral.cec'),
    cecLigacao: t(ctx, 'ral.cecLink'),
  };
  const block = ralHtml({ ambito: 'nacional', comCec: true, lingua: LOCALE[ctx.lang].html, textos });
  if (ctx.lang === 'pt') return raw(block);
  // the centres' names and areas are in Portuguese: say so, except on the national one, whose note is translated
  return raw(block.replace(/<li>(.*?)<\/li>/g, (li, inner) => (inner.includes(textos.supletivoNacional) ? li : `<li lang="pt-PT">${inner}</li>`)));
}

export function legalNotice(ctx) {
  const { site } = ctx;
  const l = site.legal;
  const address = html`<address>${l.name}<br>${l.status}<br>${NIF_LABEL[ctx.lang]} ${l.nif}<br>${l.address.map((line, i) => html`${i ? raw('<br>') : ''}${line}`)}</address>`;
  const mail = html`<a href="mailto:${site.email}">${site.email}</a>`;
  // Aqui a ligação é simples: o Livro (o ícone) só aparece no rodapé.
  const book = html`<p><a href="${LIVRO_URL}" target="_blank" rel="noopener">www.livroreclamacoes.pt</a></p>`;
  const ral = disputeResolution(ctx);
  const text = {
    pt: () => ({
      title: 'Aviso legal',
      description: 'Quem gere a Picnic Club: identificação, contactos, marca, livro de reclamações e resolução de litígios.',
      sections: html`
<h2>Quem somos</h2>
<p>Este site e as experiências PICNIC CLUB são prestados por:</p>
${address}
<p>Email: ${mail}<br>Telefone: ${phone(ctx)}</p>
<h2>Marca</h2>
<p>${l.trademark}</p>
<h2>Livro de Reclamações</h2>
<p>Pode apresentar uma reclamação no Livro de Reclamações Eletrónico:</p>
${book}
<h2>Resolução alternativa de litígios</h2>
<p>Se um litígio não puder ser resolvido diretamente connosco, pode recorrer a uma entidade de resolução alternativa de litígios de consumo (RAL).</p>
${ral}`,
    }),
    en: () => ({
      title: 'Legal notice',
      description: 'Who runs Picnic Club: identification, contacts, trademark, complaints book and dispute resolution.',
      sections: html`
<h2>Who we are</h2>
<p>This website and the PICNIC CLUB experiences are provided by:</p>
${address}
<p>Email: ${mail}<br>Phone: ${phone(ctx)}</p>
<h2>Trademark</h2>
<p>${l.trademark}</p>
<h2>Complaints book</h2>
<p>You can file a complaint in the Portuguese electronic complaints book (Livro de Reclamações Eletrónico):</p>
${book}
<h2>Alternative dispute resolution</h2>
<p>If a dispute cannot be settled with us directly, you can turn to an alternative dispute resolution (ADR) entity for consumer disputes.</p>
${ral}`,
    }),
    es: () => ({
      title: 'Aviso legal',
      description: 'Quién gestiona Picnic Club: identificación, contacto, marca, libro de reclamaciones y resolución de litigios.',
      sections: html`
<h2>Quiénes somos</h2>
<p>Este sitio web y las experiencias PICNIC CLUB los presta:</p>
${address}
<p>Email: ${mail}<br>Teléfono: ${phone(ctx)}</p>
<h2>Marca</h2>
<p>${l.trademark}</p>
<h2>Libro de reclamaciones</h2>
<p>Puede presentar una reclamación en el libro de reclamaciones electrónico portugués (Livro de Reclamações Eletrónico):</p>
${book}
<h2>Resolución alternativa de litigios</h2>
<p>Si un litigio no puede resolverse directamente con nosotros, puede recurrir a una entidad de resolución alternativa de litigios de consumo.</p>
${ral}`,
    }),
    fr: () => ({
      title: 'Mentions légales',
      description: 'Qui gère Picnic Club : identification, contacts, marque, livre de réclamations et règlement des litiges.',
      sections: html`
<h2>Qui sommes-nous</h2>
<p>Ce site et les expériences PICNIC CLUB sont proposés par :</p>
${address}
<p>E-mail : ${mail}<br>Téléphone : ${phone(ctx)}</p>
<h2>Marque</h2>
<p>${l.trademark}</p>
<h2>Livre de réclamations</h2>
<p>Vous pouvez déposer une réclamation dans le livre de réclamations électronique portugais (Livro de Reclamações Eletrónico) :</p>
${book}
<h2>Règlement extrajudiciaire des litiges</h2>
<p>Si un litige ne peut pas être réglé directement avec nous, vous pouvez vous adresser à un organisme de règlement extrajudiciaire des litiges de consommation.</p>
${ral}`,
    }),
  }[ctx.lang]();
  return legalPage(ctx, { path: '/legal-notice/', ...text });
}

export function terms(ctx) {
  const c = ctx.content.policies.cancellation;
  const rules = html`<dl class="rules">${c.rules.map((r) => html`<div><dt>${r.when}</dt><dd>${r.what}</dd></div>`)}</dl>`;
  const text = {
    pt: () => ({
      title: 'Termos e cancelamentos',
      description: 'Como funciona a reserva de uma experiência Picnic Club, e a nossa política de cancelamento e de alteração de data.',
      sections: html`
<h2>Como funciona a reserva</h2>
<p>Cada experiência PICNIC CLUB é feita à medida. Depois de nos contar os seus planos, enviamos-lhe uma proposta escrita com os pormenores e o preço total, com IVA incluído. A sua experiência fica confirmada quando aceita a proposta e faz o pagamento nela indicado.</p>
<h2>Política de cancelamento</h2>
<p>O prazo de 14 dias para desistir de uma compra à distância não se aplica aqui, porque são serviços de lazer com data marcada (Decreto-Lei n.º 24/2014, art. 17.º, n.º 1). Vale a política que se segue.</p>
<p>${c.intro}</p>
${rules}
<h2>Alteração de data</h2>
${paragraphs(c.rescheduling)}
<p>${c.exceptional}</p>
<p>Obrigado pela compreensão: cada experiência PICNIC CLUB implica planeamento antecipado, preparação e compromissos com a equipa e com os fornecedores.</p>`,
    }),
    en: () => ({
      title: 'Terms & cancellations',
      description: 'How booking a Picnic Club experience works, and our cancellation and rescheduling policy.',
      sections: html`
<h2>How booking works</h2>
<p>Every PICNIC CLUB experience is tailored. Once you tell us about your plans, we send you a written proposal with the details and the total price, VAT included. Your experience is confirmed once you accept the proposal and make the payment it sets out.</p>
<h2>Cancellation policy</h2>
<p>The 14-day right to withdraw from a distance purchase does not apply here, because these are leisure services for a set date (Portuguese Decree-Law 24/2014, article 17(1)). The policy below applies instead.</p>
<p>${c.intro}</p>
${rules}
<h2>Rescheduling</h2>
${paragraphs(c.rescheduling)}
<p>${c.exceptional}</p>
<p>Thank you for understanding that every PICNIC CLUB experience involves advance planning, preparation, staff and supplier commitments.</p>`,
    }),
    es: () => ({
      title: 'Condiciones y cancelaciones',
      description: 'Cómo funciona la reserva de una experiencia Picnic Club, y nuestra política de cancelación y de cambio de fecha.',
      sections: html`
<h2>Cómo funciona la reserva</h2>
<p>Cada experiencia PICNIC CLUB se hace a medida. Cuando nos cuente sus planes, le enviaremos una propuesta por escrito con los detalles y el precio total, IVA incluido. Su experiencia queda confirmada cuando acepta la propuesta y realiza el pago que en ella se indica.</p>
<h2>Política de cancelación</h2>
<p>El plazo de 14 días para desistir de una compra a distancia no se aplica aquí, porque son servicios de ocio con fecha fijada (Decreto-Ley portugués 24/2014, art. 17, apartado 1). Se aplica la política que sigue.</p>
<p>${c.intro}</p>
${rules}
<h2>Cambio de fecha</h2>
${paragraphs(c.rescheduling)}
<p>${c.exceptional}</p>
<p>Gracias por su comprensión: cada experiencia PICNIC CLUB implica una planificación anticipada, preparación y compromisos con el equipo y con los proveedores.</p>`,
    }),
    fr: () => ({
      title: 'Conditions et annulations',
      description: 'Comment se déroule la réservation d’une expérience Picnic Club, et notre politique d’annulation et de changement de date.',
      sections: html`
<h2>Comment se déroule la réservation</h2>
<p>Chaque expérience PICNIC CLUB est conçue sur mesure. Une fois que vous nous avez parlé de vos projets, nous vous envoyons une proposition écrite avec les détails et le prix total, TVA comprise. Votre expérience est confirmée lorsque vous acceptez la proposition et effectuez le paiement qui y est indiqué.</p>
<h2>Politique d’annulation</h2>
<p>Le délai de rétractation de 14 jours prévu pour les achats à distance ne s’applique pas ici, car il s’agit de services de loisirs à date fixe (décret-loi portugais 24/2014, art. 17, paragraphe 1). C’est la politique ci-dessous qui s’applique.</p>
<p>${c.intro}</p>
${rules}
<h2>Changement de date</h2>
${paragraphs(c.rescheduling)}
<p>${c.exceptional}</p>
<p>Merci de votre compréhension : chaque expérience PICNIC CLUB implique une planification en amont, une préparation et des engagements auprès de l’équipe et des fournisseurs.</p>`,
    }),
  }[ctx.lang]();
  return legalPage(ctx, { path: '/terms/', ...text });
}

export function privacy(ctx) {
  const { site } = ctx;
  const mail = html`<a href="mailto:${site.email}">${site.email}</a>`;
  // The controller's address (GDPR art. 13(1)(a)): the one of the legal notice, on one line.
  const postal = site.legal.address.join(', ');
  const cookiesLink = html`<a href="${localize(ctx, '/cookies/')}">Cookies</a>`;
  const text = {
    pt: () => ({
      title: 'Privacidade',
      description: 'Como a Picnic Club usa os dados pessoais que partilha através deste site.',
      sections: html`
<h2>Responsável pelo tratamento</h2>
<p>${site.legal.name} (PICNIC CLUB), NIF ${site.legal.nif}, com morada em ${postal}, contactável através de ${mail}, é a responsável pelo tratamento dos seus dados pessoais.</p>
<h2>Que dados recolhemos e porquê</h2>
<p><strong>Pedidos de proposta.</strong> Quando envia o formulário «Pedir proposta», recebemos o seu nome, o seu email, o seu telefone se o indicar, e o que nos conta sobre os seus planos (tipo de experiência, data, local, número de convidados e como nos conheceu). Usamos estes dados apenas para lhe responder e preparar a sua proposta: diligências pré-contratuais a seu pedido (RGPD, art. 6.º, n.º 1, alínea b)).</p>
<p><strong>Testemunhos.</strong> Quando escreve um testemunho, recebemos os vossos nomes, de onde são, a experiência, quando foi, o texto e o seu email. Só publicamos os nomes, o local e o texto com o seu consentimento (art. 6.º, n.º 1, alínea a)), que pode retirar a qualquer momento. O email nunca é publicado: usamo-lo para confirmar que o testemunho é seu. Podemos corrigir erros de escrita ou retirar dados pessoais, sem mudar o sentido.</p>
<p><strong>Formulários dos nossos anúncios no Instagram e no Facebook.</strong> Se pedir uma proposta no formulário de um anúncio nosso no Instagram ou no Facebook, a Meta Platforms Ireland recolhe os dados que indicar (nome, telefone, email e as respostas ao formulário) e entrega-no-los. Guardamo-los numa folha de cálculo do Google, a que só acedem a Picnic Club e quem gere os nossos anúncios. Tratamo-los como os pedidos de proposta deste site: só para lhe responder e preparar a proposta (RGPD, art. 6.º, n.º 1, alínea b)), e apagamo-los nos mesmos prazos.</p>
<p><strong>WhatsApp, email e telefone.</strong> Se nos contactar diretamente, usamos as suas mensagens para lhe responder.</p>
<p><strong>Visitas ao site.</strong> Para saber quantas são, contamos as páginas vistas no próprio site, sem guardar nada no seu browser nem o endereço IP: só a página, de onde veio a visita (por exemplo, do Google) e o país. É o nosso interesse legítimo (art. 6.º, n.º 1, alínea f)).</p>
<h2>Fotografias</h2>
<p>${FRASE_FOTOGRAFIAS}</p>
<h2>Durante quanto tempo os guardamos</h2>
<p>Os pedidos que não dão origem a uma reserva são guardados enquanto fizerem falta para responder. Os registos das reservas são guardados durante o tempo que a lei exige. Os testemunhos ficam publicados até nos pedir que os retiremos. Um testemunho que não publicamos é apagado quando o recusamos, ou ao fim de 90 dias.</p>
<h2>Quem nos ajuda</h2>
<p>O site está alojado na Cloudflare (Cloudflare, Inc., Estados Unidos), os formulários são tratados pela Cloudflare (Cloudflare, Inc.), o nosso email é fornecido pela Hostinger e os pedidos dos formulários dos anúncios ficam numa folha de cálculo do Google (Google Ireland Limited). As transferências para fora da UE assentam no Quadro de Privacidade de Dados UE-EUA e nas cláusulas contratuais-tipo da Comissão Europeia. Se nos enviar mensagens por WhatsApp, Instagram ou Facebook, a Meta Platforms Ireland trata essas mensagens nos seus próprios termos. O site e o painel são mantidos pela R-Digital (Portugal), como subcontratante (RGPD, art. 28.º).</p>
<p>${FRASE_PAGINA_META.replace('página no Facebook e/ou perfil no Instagram', 'página no Facebook e perfil no Instagram')}</p>
<p>Os ficheiros deste site estão num repositório público (GitHub), e o histórico desse repositório guarda as versões anteriores das páginas. Por isso, o que nos envia pelo formulário «Pedir proposta» e o seu email nunca entram no repositório; dos testemunhos, só entra o que publicamos com o seu consentimento (os nomes, o local e o texto).</p>
<h2>Os seus direitos</h2>
<p>Pode pedir o acesso aos seus dados, a sua retificação ou o seu apagamento, a limitação do tratamento ou opor-se a ele, e recebê-los num formato portável, escrevendo para ${mail}. Pode também apresentar reclamação à Comissão Nacional de Proteção de Dados, a CNPD (<a href="https://www.cnpd.pt">cnpd.pt</a>).</p>
<h2>Cookies</h2>
<p>Este site não usa cookies. Veja ${cookiesLink}.</p>`,
    }),
    en: () => ({
      title: 'Privacy',
      description: 'How Picnic Club uses the personal data you share through this website.',
      sections: html`
<h2>Who is responsible</h2>
<p>${site.legal.name} (PICNIC CLUB), NIF ${site.legal.nif}, with address at ${postal}, contactable at ${mail}, is responsible for your personal data.</p>
<h2>What we collect, and why</h2>
<p><strong>Enquiries.</strong> When you send the “Plan your experience” form we receive your name, email, phone number if you give it, and what you tell us about your plans (type of experience, date, place, number of guests, how you heard about us). We use them only to reply and to prepare your proposal: steps taken at your request before a contract (GDPR art. 6(1)(b)).</p>
<p><strong>Reviews.</strong> When you write a review we receive your names, where you are from, the experience, when it was, your text and your email. We publish the names, the place and the text only with your consent (art. 6(1)(a)), which you can withdraw at any time. The email is never published; we use it to confirm the review is yours. We may correct typos or remove personal details, without changing what you say.</p>
<p><strong>Forms in our Instagram and Facebook ads.</strong> If you ask for a proposal through the form in one of our Instagram or Facebook ads, Meta Platforms Ireland collects the details you give (name, phone, email and your answers) and passes them on to us. We keep them in a Google spreadsheet that only Picnic Club and the person who runs our ads can open. We treat them like the enquiries sent on this website: only to reply and prepare your proposal (GDPR art. 6(1)(b)), and we delete them on the same schedule.</p>
<p><strong>WhatsApp, email and phone.</strong> If you contact us directly, we use your messages to reply.</p>
<p><strong>Visits to this website.</strong> To know how many there are, we count the pages viewed on the website itself, without storing anything in your browser or keeping your IP address: only the page, where the visit came from (for example, Google) and the country. This is our legitimate interest (art. 6(1)(f)).</p>
<h2>Photographs</h2>
<p>We publish photographs of clients and of their proposals only with written permission, given for that purpose; you can withdraw it at any time by email.</p>
<h2>How long we keep it</h2>
<p>Enquiries that do not become a booking are kept for as long as we need them to reply. Booking records are kept for as long as the law requires. Reviews stay published until you ask us to remove them. A review we do not publish is deleted when we decline it, or after 90 days.</p>
<h2>Who helps us</h2>
<p>The website is hosted by Cloudflare (Cloudflare, Inc., United States), the forms are processed by Cloudflare (Cloudflare, Inc.), our email is provided by Hostinger, and the enquiries from our ad forms are kept in a Google spreadsheet (Google Ireland Limited). Transfers outside the EU rely on the EU–US Data Privacy Framework and the European Commission’s standard contractual clauses. If you message us on WhatsApp, Instagram or Facebook, Meta Platforms Ireland processes those messages under its own terms. The website and its panel are maintained by R-Digital (Portugal), as a processor (GDPR art. 28).</p>
<p>We have a Facebook page and an Instagram profile. We and Meta Platforms Ireland Ltd. are joint controllers of the statistics of those pages (“Page Insights”), under Meta’s joint controller addendum: Meta is the primary controller, and it is to Meta that you can address requests about that data. What you post or send us on those platforms is also subject to Meta’s privacy policy.</p>
<p>The files of this website live in a public repository (GitHub), whose history keeps the earlier versions of the pages. For that reason, what you send us through the “Plan your experience” form and your email never enter the repository; of the reviews, only what we publish with your consent (the names, the place and the text) does.</p>
<h2>Your rights</h2>
<p>You can ask to access, correct or delete your data, to restrict or object to its use, and to receive it in a portable format, by writing to ${mail}. You can also complain to the Portuguese data protection authority, CNPD (<a href="https://www.cnpd.pt">cnpd.pt</a>).</p>
<h2>Cookies</h2>
<p>This website uses no cookies. See ${cookiesLink}.</p>`,
    }),
    es: () => ({
      title: 'Privacidad',
      description: 'Cómo usa Picnic Club los datos personales que comparte a través de este sitio web.',
      sections: html`
<h2>Responsable del tratamiento</h2>
<p>${site.legal.name} (PICNIC CLUB), NIF ${site.legal.nif}, con domicilio en ${postal}, con quien puede contactar en ${mail}, es la responsable del tratamiento de sus datos personales.</p>
<h2>Qué datos recogemos y por qué</h2>
<p><strong>Solicitudes de propuesta.</strong> Cuando envía el formulario «Solicitar propuesta», recibimos su nombre, su email, su teléfono si lo indica, y lo que nos cuenta sobre sus planes (tipo de experiencia, fecha, lugar, número de invitados y cómo nos conoció). Usamos estos datos solo para responderle y preparar su propuesta: medidas precontractuales aplicadas a petición suya (RGPD, art. 6, apartado 1, letra b)).</p>
<p><strong>Opiniones.</strong> Cuando escribe una opinión, recibimos sus nombres, de dónde son, la experiencia, cuándo fue, el texto y su email. Solo publicamos los nombres, el lugar y el texto con su consentimiento (art. 6, apartado 1, letra a)), que puede retirar en cualquier momento. El email nunca se publica: lo usamos para confirmar que la opinión es suya. Podemos corregir errores de escritura o retirar datos personales, sin cambiar el sentido.</p>
<p><strong>Formularios de nuestros anuncios en Instagram y Facebook.</strong> Si solicita una propuesta en el formulario de uno de nuestros anuncios en Instagram o Facebook, Meta Platforms Ireland recoge los datos que indique (nombre, teléfono, email y sus respuestas) y nos los entrega. Los guardamos en una hoja de cálculo de Google a la que solo acceden Picnic Club y quien gestiona nuestros anuncios. Los tratamos como las solicitudes enviadas en este sitio: solo para responderle y preparar su propuesta (RGPD, art. 6, apartado 1, letra b)), y los borramos en los mismos plazos.</p>
<p><strong>WhatsApp, email y teléfono.</strong> Si nos contacta directamente, usamos sus mensajes para responderle.</p>
<p><strong>Visitas al sitio web.</strong> Para saber cuántas son, contamos las páginas vistas en el propio sitio, sin guardar nada en su navegador ni la dirección IP: solo la página, de dónde viene la visita (por ejemplo, de Google) y el país. Es nuestro interés legítimo (art. 6, apartado 1, letra f)).</p>
<h2>Fotografías</h2>
<p>Publicamos fotografías de clientes y de sus pedidas solo con autorización escrita, dada para este fin; puede retirarla en cualquier momento por email.</p>
<h2>Durante cuánto tiempo los conservamos</h2>
<p>Las solicitudes que no dan lugar a una reserva se conservan mientras hagan falta para responder. Los registros de las reservas se conservan durante el tiempo que exige la ley. Las opiniones permanecen publicadas hasta que nos pida que las retiremos. Una opinión que no publicamos se borra cuando la rechazamos, o al cabo de 90 días.</p>
<h2>Quién nos ayuda</h2>
<p>El sitio web está alojado en Cloudflare (Cloudflare, Inc., Estados Unidos), los formularios los gestiona Cloudflare (Cloudflare, Inc.), nuestro email lo proporciona Hostinger y las solicitudes de los formularios de los anuncios se guardan en una hoja de cálculo de Google (Google Ireland Limited). Las transferencias fuera de la UE se basan en el Marco de Privacidad de Datos UE-EE. UU. y en las cláusulas contractuales tipo de la Comisión Europea. Si nos escribe por WhatsApp, Instagram o Facebook, Meta Platforms Ireland trata esos mensajes según sus propias condiciones. El sitio web y su panel los mantiene R-Digital (Portugal), como encargada del tratamiento (RGPD, art. 28).</p>
<p>Tenemos página en Facebook y perfil en Instagram. Las estadísticas de esas páginas («Page Insights») se tratan en régimen de corresponsabilidad con Meta Platforms Ireland Ltd., conforme al anexo de corresponsabilidad de Meta: Meta es la responsable principal y es a ella a quien puede dirigir las solicitudes sobre esos datos. Lo que publica o nos envía en esas plataformas se rige también por la política de privacidad de Meta.</p>
<p>Los archivos de este sitio web están en un repositorio público (GitHub), cuyo historial guarda las versiones anteriores de las páginas. Por eso, lo que nos envía mediante el formulario «Solicitar propuesta» y su email nunca entran en el repositorio; de las opiniones, solo entra lo que publicamos con su consentimiento (los nombres, el lugar y el texto).</p>
<h2>Sus derechos</h2>
<p>Puede solicitar el acceso a sus datos, su rectificación o su supresión, la limitación del tratamiento u oponerse a él, y recibirlos en un formato portable, escribiendo a ${mail}. También puede presentar una reclamación ante la autoridad portuguesa de protección de datos, la CNPD (<a href="https://www.cnpd.pt">cnpd.pt</a>).</p>
<h2>Cookies</h2>
<p>Este sitio web no usa cookies. Consulte ${cookiesLink}.</p>`,
    }),
    fr: () => ({
      title: 'Confidentialité',
      description: 'Comment Picnic Club utilise les données personnelles que vous partagez sur ce site.',
      sections: html`
<h2>Responsable du traitement</h2>
<p>${site.legal.name} (PICNIC CLUB), NIF ${site.legal.nif}, domiciliée ${postal}, joignable à l’adresse ${mail}, est responsable du traitement de vos données personnelles.</p>
<h2>Les données que nous recueillons, et pourquoi</h2>
<p><strong>Demandes de proposition.</strong> Lorsque vous envoyez le formulaire « Demander une proposition », nous recevons votre nom, votre e-mail, votre téléphone si vous l’indiquez, et ce que vous nous dites de vos projets (type d’expérience, date, lieu, nombre d’invités et comment vous nous avez connus). Nous les utilisons uniquement pour vous répondre et préparer votre proposition : mesures précontractuelles prises à votre demande (RGPD, art. 6, paragraphe 1, point b)).</p>
<p><strong>Avis.</strong> Lorsque vous écrivez un avis, nous recevons vos prénoms, votre provenance, l’expérience, sa date, votre texte et votre e-mail. Nous ne publions les prénoms, le lieu et le texte qu’avec votre consentement (art. 6, paragraphe 1, point a)), que vous pouvez retirer à tout moment. L’e-mail n’est jamais publié : nous l’utilisons pour confirmer que l’avis est bien le vôtre. Nous pouvons corriger les fautes d’orthographe ou retirer des données personnelles, sans en changer le sens.</p>
<p><strong>Formulaires de nos publicités sur Instagram et Facebook.</strong> Si vous demandez une proposition via le formulaire de l’une de nos publicités sur Instagram ou Facebook, Meta Platforms Ireland recueille les informations que vous indiquez (nom, téléphone, e-mail et vos réponses) et nous les transmet. Nous les conservons dans une feuille de calcul Google, à laquelle seuls Picnic Club et la personne qui gère nos publicités ont accès. Nous les traitons comme les demandes envoyées sur ce site : uniquement pour vous répondre et préparer votre proposition (RGPD, art. 6, paragraphe 1, point b)), et nous les supprimons dans les mêmes délais.</p>
<p><strong>WhatsApp, e-mail et téléphone.</strong> Si vous nous contactez directement, nous utilisons vos messages pour vous répondre.</p>
<p><strong>Visites du site.</strong> Pour savoir combien il y en a, nous comptons les pages vues sur le site lui-même, sans rien conserver dans votre navigateur et sans garder votre adresse IP : seulement la page, la provenance de la visite (par exemple, Google) et le pays. C’est notre intérêt légitime (art. 6, paragraphe 1, point f)).</p>
<h2>Photographies</h2>
<p>Nous ne publions des photographies de clients et de leurs demandes qu’avec une autorisation écrite, donnée à cette fin ; vous pouvez la retirer à tout moment par e-mail.</p>
<h2>Durée de conservation</h2>
<p>Les demandes qui n’aboutissent pas à une réservation sont conservées tant qu’elles sont nécessaires pour vous répondre. Les dossiers de réservation sont conservés pendant la durée exigée par la loi. Les avis restent publiés jusqu’à ce que vous nous demandiez de les retirer. Un avis que nous ne publions pas est supprimé lorsque nous le refusons, ou au bout de 90 jours.</p>
<h2>Nos prestataires</h2>
<p>Le site est hébergé par Cloudflare (Cloudflare, Inc., États-Unis), les formulaires sont traités par Cloudflare (Cloudflare, Inc.), notre messagerie est fournie par Hostinger et les demandes issues des formulaires de nos publicités sont conservées dans une feuille de calcul Google (Google Ireland Limited). Les transferts hors de l’UE reposent sur le cadre de protection des données UE–États-Unis et sur les clauses contractuelles types de la Commission européenne. Si vous nous écrivez sur WhatsApp, Instagram ou Facebook, Meta Platforms Ireland traite ces messages selon ses propres conditions. Le site et son panneau de gestion sont maintenus par R-Digital (Portugal), en tant que sous-traitant (RGPD, art. 28).</p>
<p>Nous avons une page Facebook et un profil Instagram. Les statistiques de ces pages (« Page Insights ») sont traitées en responsabilité conjointe avec Meta Platforms Ireland Ltd., selon l’addendum de responsabilité conjointe de Meta : Meta en est la responsable principale et c’est à elle que vous pouvez adresser vos demandes concernant ces données. Ce que vous publiez ou nous envoyez sur ces plateformes relève aussi de la politique de confidentialité de Meta.</p>
<p>Les fichiers de ce site se trouvent dans un dépôt public (GitHub), dont l’historique conserve les versions antérieures des pages. C’est pourquoi ce que vous nous envoyez par le formulaire « Demander une proposition » et votre e-mail n’entrent jamais dans le dépôt ; des avis, seul ce que nous publions avec votre consentement (les prénoms, le lieu et le texte) y entre.</p>
<h2>Vos droits</h2>
<p>Vous pouvez demander l’accès à vos données, leur rectification ou leur effacement, la limitation de leur traitement ou vous y opposer, et les recevoir dans un format portable, en écrivant à ${mail}. Vous pouvez aussi introduire une réclamation auprès de l’autorité portugaise de protection des données, la CNPD (<a href="https://www.cnpd.pt">cnpd.pt</a>).</p>
<h2>Cookies</h2>
<p>Ce site n’utilise aucun cookie. Voir ${cookiesLink}.</p>`,
    }),
  }[ctx.lang]();
  return legalPage(ctx, { path: '/privacy/', ...text });
}

// The language a visitor chooses with the language switch is the one thing kept on their device
// (site.js). It never leaves it, so it needs no consent; this page has to say so.
export function cookies(ctx) {
  const privacyPage = localize(ctx, '/privacy/');
  const text = {
    pt: () => ({
      title: 'Cookies',
      description: 'O site da Picnic Club não usa cookies nem rastreamento.',
      sections: html`
<h2>Sem cookies, sem rastreamento</h2>
<p>Este site não usa cookies, píxeis de publicidade nem qualquer outra tecnologia de rastreamento. É por isso que não vê nenhum aviso de cookies. As visitas contam-se no próprio site, sem guardar nada no seu browser: veja <a href="${privacyPage}">Privacidade</a>.</p>
<p>A única coisa que pode guardar no seu aparelho é a língua que escolher, e só se a escolher no seletor de línguas (EN · PT · ES · FR): o seu browser lembra-se dela para que o site abra nessa língua da próxima vez. Essa escolha nunca sai do seu aparelho, e apagar os dados do site no browser remove-a.</p>
<p>Os tipos de letra e as imagens são servidos pelo nosso próprio site. As ligações para o Instagram, o Facebook e o WhatsApp só o levam a esses serviços quando decide segui-las; a partir daí aplicam-se as políticas deles.</p>`,
    }),
    en: () => ({
      title: 'Cookies',
      description: 'Picnic Club’s website uses no cookies and no tracking.',
      sections: html`
<h2>No cookies, no tracking</h2>
<p>This website does not use cookies, advertising pixels or any other tracking technology. That is why you see no cookie banner. Visits are counted on the website itself, without keeping anything in your browser: see <a href="${privacyPage}">Privacy</a>.</p>
<p>The only thing it can keep on your device is your choice of language, and only if you make one with the language switch (EN · PT · ES · FR): your browser remembers it so the site opens in that language next time. It never leaves your device, and clearing your browser’s data for this site removes it.</p>
<p>Our fonts and images are served from our own website. Links to Instagram, Facebook and WhatsApp only take you to those services when you choose to follow them; from then on their own policies apply.</p>`,
    }),
    es: () => ({
      title: 'Cookies',
      description: 'El sitio web de Picnic Club no usa cookies ni seguimiento.',
      sections: html`
<h2>Sin cookies, sin seguimiento</h2>
<p>Este sitio web no usa cookies, píxeles publicitarios ni ninguna otra tecnología de seguimiento. Por eso no ve ningún aviso de cookies. Las visitas se cuentan en el propio sitio, sin guardar nada en su navegador: consulte <a href="${privacyPage}">Privacidad</a>.</p>
<p>Lo único que puede guardar en su dispositivo es el idioma que elija, y solo si lo elige en el selector de idiomas (EN · PT · ES · FR): su navegador lo recuerda para que el sitio se abra en ese idioma la próxima vez. Esa elección nunca sale de su dispositivo, y borrar los datos del sitio en el navegador la elimina.</p>
<p>Las fuentes y las imágenes las sirve nuestro propio sitio web. Los enlaces a Instagram, Facebook y WhatsApp solo le llevan a esos servicios cuando decide seguirlos; a partir de ahí se aplican sus políticas.</p>`,
    }),
    fr: () => ({
      title: 'Cookies',
      description: 'Le site de Picnic Club n’utilise ni cookies ni traceurs.',
      sections: html`
<h2>Ni cookies, ni traceurs</h2>
<p>Ce site n’utilise ni cookies, ni pixels publicitaires, ni aucune autre technologie de suivi. C’est pourquoi vous ne voyez aucun bandeau de cookies. Les visites sont comptées sur le site lui-même, sans rien conserver dans votre navigateur : voir <a href="${privacyPage}">Confidentialité</a>.</p>
<p>La seule chose qu’il peut conserver sur votre appareil est la langue que vous choisissez, et seulement si vous la choisissez avec le sélecteur de langue (EN · PT · ES · FR) : votre navigateur s’en souvient pour que le site s’ouvre dans cette langue la prochaine fois. Ce choix ne quitte jamais votre appareil, et effacer les données du site dans votre navigateur le supprime.</p>
<p>Nos polices et nos images sont servies par notre propre site. Les liens vers Instagram, Facebook et WhatsApp ne vous mènent vers ces services que si vous choisissez de les suivre ; leurs propres politiques s’appliquent alors.</p>`,
    }),
  }[ctx.lang]();
  return legalPage(ctx, { path: '/cookies/', ...text });
}

// GitHub Pages serves one 404 page for every address, so it speaks all four languages.
export function notFound(ctx) {
  const body = html`
<section class="wrap page-head page-head--centre" aria-labelledby="page-title">
  <p class="eyebrow">${t(ctx, 'notFound.eyebrow')}</p>
  <h1 class="display" id="page-title">${t(ctx, 'notFound.title')}</h1>
  <p class="page-head__lead">${t(ctx, 'notFound.lead')}</p>
  <p><a class="button button--dark" href="${localize(ctx, '/')}">${t(ctx, 'notFound.back')}</a></p>
  <p class="page-head__other" lang="pt-PT">A página que procura não existe. <a href="/pt/">Ir para a página inicial em português</a>.</p>
  <p class="page-head__other" lang="es">La página que busca no existe. <a href="/es/">Ir a la página de inicio en español</a>.</p>
  <p class="page-head__other" lang="fr">La page que vous cherchez n’existe pas. <a href="/fr/">Aller à l’accueil en français</a>.</p>
</section>`;
  return { path: '/404.html', title: t(ctx, 'notFound.seoTitle'), description: t(ctx, 'notFound.seoDescription'), image: logoShareImage(ctx), body, noIndex: true };
}
