document.querySelectorAll(".mobile-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    link.closest(".mobile-nav").open = false;
  });
});

document.querySelectorAll(".mobile-nav").forEach((menu) => {
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
});

// Dismiss an open mobile menu when the visitor returns to the page.
document.addEventListener("click", (event) => {
  document.querySelectorAll(".mobile-nav[open]").forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});

// Keep mobile contact actions handy, without covering the consultation form.
const contactBar = document.querySelector('.mobile-contact-bar');
const contactPanel = document.querySelector('#contact');
if (contactBar && contactPanel && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    contactBar.hidden = entry.isIntersecting;
  }, { rootMargin: '0px 0px -80px 0px', threshold: 0 }).observe(contactPanel);
}

const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  let scrollTick = false;
  const updateBackToTop = () => {
    backToTop.hidden = window.scrollY < 500;
    scrollTick = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      scrollTick = true;
      requestAnimationFrame(updateBackToTop);
    }
  }, {passive:true});
  window.addEventListener('pageshow', updateBackToTop);
  backToTop.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    const topLink = document.querySelector('header .header-wordmark');
    if (topLink) topLink.focus({preventScroll:true});
  });
  updateBackToTop();
}

// Leave the form unobstructed while a phone's keyboard is open.
const isFormField = (element) => element && element.matches('input, textarea, select');
document.addEventListener('focusin', (event) => {
  if (isFormField(event.target)) document.body.classList.add('form-field-active');
});
document.addEventListener('focusout', () => {
  requestAnimationFrame(() => {
    if (!isFormField(document.activeElement)) document.body.classList.remove('form-field-active');
  });
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1100) document.querySelectorAll('.mobile-nav[open]').forEach(menu => { menu.open = false; });
}, {passive:true});

// Preserve one-open-at-a-time behavior in browsers without details name support.
document.querySelectorAll('details[name]').forEach((details) => {
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    const group = details.getAttribute('name');
    document.querySelectorAll('details[name][open]').forEach((other) => {
      if (other !== details && other.getAttribute('name') === group) other.open = false;
    });
  });
});

// Show the current homepage section in both header menus.
if (document.querySelector('.reference-home')) {
  const sectionIds = ['about', 'practice', 'team', 'articles', 'contact'];
  const sectionLinks = document.querySelectorAll('header nav a');
  let navTick = false;
  const updateCurrentSection = () => {
    let current = 'home';
    const threshold = Math.min(200, window.innerHeight * .3);
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      const target = id === 'contact' ? section?.closest('.contact-section') : section;
      if (target && target.getBoundingClientRect().top <= threshold) current = id;
    });
    sectionLinks.forEach((link) => {
      if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    navTick = false;
  };
  window.addEventListener('scroll', () => {
    if (!navTick) { navTick = true; requestAnimationFrame(updateCurrentSection); }
  }, {passive:true});
  window.addEventListener('pageshow', updateCurrentSection);
  window.addEventListener('resize', updateCurrentSection, {passive:true});
  updateCurrentSection();
}
