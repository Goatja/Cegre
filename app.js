(() => {
  'use strict';

  const doc = document.documentElement;
  const reduceMotion = doc.classList.contains('reduce-motion');
  const params = new URLSearchParams(location.search);
  const isScreenshot = params.has('screenshot');
  const rawP = params.has('p') ? Number.parseFloat(params.get('p')) : null;
  const forcedP = Number.isFinite(rawP)
    ? Math.min(5, Math.max(0, isScreenshot && rawP <= 1 ? rawP * 5 : rawP))
    : null;

  const scenes = Array.from(document.querySelectorAll('.scene'));
  const track = document.getElementById('track');
  const header = document.getElementById('site-header');
  const frame = document.getElementById('frame');
  const wipe = document.getElementById('wipe');
  const wa = document.querySelector('.wa');
  const loader = document.getElementById('loader');
  const year = document.getElementById('year');

  const sceneParts = scenes.map((scene) => ({
    far: scene.querySelector('.layer--far'),
    mid: scene.querySelector('.layer--mid'),
    near: scene.querySelector('.layer--near'),
    copy: scene.querySelector('.scene-copy'),
  }));

  if (year) year.textContent = String(new Date().getFullYear());

  /* ===== Loader ===== */
  const dismissLoader = () => {
    doc.classList.remove('is-loading');
    if (!loader) return;
    window.setTimeout(() => loader.remove(), 700);
  };

  const warmDecodeLayers = () => {
    document.querySelectorAll('.scene:not([data-scene="0"]) .layer').forEach((img) => {
      if (typeof img.decode === 'function') img.decode().catch(() => {});
    });
  };

  if (isScreenshot && loader) {
    loader.style.display = 'none';
    loader.remove();
  } else if (doc.classList.contains('is-loading')) {
    let dismissed = false;
    const once = () => {
      if (dismissed) return;
      dismissed = true;
      dismissLoader();
      warmDecodeLayers();
    };
    window.addEventListener('load', () => {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(once).catch(once);
      else once();
    }, { once: true });
    window.setTimeout(once, 3500);
  } else if (loader) {
    loader.remove();
    warmDecodeLayers();
  }

  /* ===== Scroll progress fallback ===== */
  const scrollProgress = document.getElementById('scroll-progress');
  const updateScrollProgress = (p) => {
    if (!scrollProgress || reduceMotion) return;
    if (!CSS.supports('animation-timeline', 'scroll()') || isScreenshot) {
      scrollProgress.style.transform = `scaleX(${clamp(p / 5, 0, 1).toFixed(4)})`;
    }
  };
  /* ===== Scroll model ===== */
  let maxScroll = 1;
  let targetP = 0;
  let currentP = 0;
  let animating = false;
  let countersDone = false;

  const measure = () => {
    maxScroll = Math.max(1, (track ? track.offsetHeight : window.innerHeight) - window.innerHeight);
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const smooth = (value) => value * value * (3 - 2 * value);

  const setTransform = (el, value) => {
    if (el) el.style.transform = value;
  };

  const renderScene = (index, p) => {
    const scene = scenes[index];
    const parts = sceneParts[index];
    if (!scene || !parts) return;
    const u = clamp(p - index, -0.6, 0.6);
    const strength = Math.abs(u) / 0.5;

    setTransform(parts.far, `translate3d(0, ${(u * 1.2).toFixed(3)}%, 0) scale(1.03)`);
    setTransform(parts.mid, `translate3d(0, ${(u * 3).toFixed(3)}%, 0) scale(1.07)`);
    setTransform(parts.near, `translate3d(0, ${(u * 6).toFixed(3)}%, 0) scale(1.1)`);

    if (parts.copy) {
      parts.copy.style.transform = `translate3d(0, ${(u * 28).toFixed(2)}px, 0)`;
      parts.copy.style.opacity = String(clamp(1 - strength * 0.55, 0, 1));
    }
  };

  const renderWipe = (p) => {
    if (!wipe) return;
    const boundary = clamp(Math.floor(p), 0, 4);
    const d = p - (boundary + 0.5);
    const raw = clamp(1 - Math.abs(d) / 0.17, 0, 1);
    const e = smooth(raw);

    if (e <= 0.001) {
      wipe.classList.remove('is-on');
      wipe.style.transform = 'none';
      wipe.style.clipPath = 'none';
      return;
    }

    wipe.classList.add('is-on');
    const direction = d < 0 ? 1 : -1;
    const slide = ((1 - e) * 100).toFixed(3);

    if (boundary === 0) {
      wipe.style.clipPath = 'none';
      wipe.style.transform = `translate3d(${direction * slide}%, 0, 0)`;
    } else if (boundary === 1) {
      wipe.style.clipPath = 'none';
      wipe.style.transform = `translate3d(0, ${direction * slide}%, 0)`;
    } else if (boundary === 2) {
      wipe.style.transform = 'none';
      wipe.style.clipPath = `inset(0 ${slide}% 0 ${slide}%)`;
    } else if (boundary === 3) {
      wipe.style.transform = 'none';
      wipe.style.clipPath = `inset(${slide}% 0 ${slide}% 0)`;
    } else {
      wipe.style.transform = 'none';
      wipe.style.clipPath = `circle(${(e * 78).toFixed(2)}% at 50% 50%)`;
    }
  };

  const activate = (active) => {
    scenes.forEach((scene, index) => {
      const isActive = index === active;
      scene.classList.toggle('is-active', isActive);
      if (!reduceMotion) scene.inert = !isActive;
    });
  };

  const runCounters = () => {
    if (countersDone) return;
    countersDone = true;
    const counters = Array.from(document.querySelectorAll('[data-count]'));
    const format = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

    counters.forEach((el) => {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      if (reduceMotion || isScreenshot) {
        el.textContent = format(target);
        return;
      }
      const duration = 1300;
      const start = performance.now();
      const tick = (now) => {
        const t = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = format(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  const render = (p) => {
    const active = clamp(Math.round(p), 0, 5);
    activate(active);

    scenes.forEach((scene, index) => {
      if (index === active) renderScene(index, p);
    });

    renderWipe(p);

    if (header) {
      const headerVisible = p > 0.04;
      header.classList.toggle('is-visible', headerVisible);
      header.inert = !headerVisible;
    }
    if (wa) {
      const waHidden = p < 0.04 || p > 4.55;
      wa.classList.toggle('is-hidden', waHidden);
      wa.inert = waHidden;
    }

    if (active === 1) runCounters();
    updateScrollProgress(p);
  };

  const step = () => {
    currentP += (targetP - currentP) * 0.18;
    if (Math.abs(targetP - currentP) < 0.0006) currentP = targetP;
    render(currentP);
    if (Math.abs(targetP - currentP) > 0.0001) {
      requestAnimationFrame(step);
    } else {
      animating = false;
    }
  };

  const requestRender = () => {
    if (animating) return;
    animating = true;
    requestAnimationFrame(step);
  };

  const readScroll = () => {
    const ratio = clamp(window.scrollY / maxScroll, 0, 1);
    targetP = ratio * 5;
  };

  measure();

  if (reduceMotion) {
    activate(0);
    scenes.forEach((scene) => { scene.inert = false; });
    if (header) {
      header.classList.add('is-visible');
      header.inert = false;
    }
    if (wa) {
      wa.classList.add('is-hidden');
      wa.inert = true;
    }
    if (loader) loader.remove();
  } else if (forcedP !== null) {
    currentP = forcedP;
    targetP = forcedP;
    render(forcedP);
  } else {
    readScroll();
    currentP = targetP;
    render(currentP);
    window.addEventListener('scroll', () => {
      readScroll();
      requestRender();
    }, { passive: true });
    window.addEventListener('resize', () => {
      measure();
      readScroll();
      requestRender();
    }, { passive: true });
    render(currentP);
  }

  /* ===== Pointer parallax ===== */
  if (!reduceMotion && frame && window.matchMedia('(pointer: fine)').matches) {
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let pointerFrame = 0;

    const pointerLoop = () => {
      px += (tx - px) * 0.08;
      py += (ty - py) * 0.08;
      frame.style.setProperty('--px', px.toFixed(4));
      frame.style.setProperty('--py', py.toFixed(4));
      if (Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001) {
        pointerFrame = requestAnimationFrame(pointerLoop);
      } else {
        pointerFrame = 0;
      }
    };

    window.addEventListener('pointermove', (event) => {
      tx = (event.clientX / window.innerWidth - 0.5) * 2;
      ty = (event.clientY / window.innerHeight - 0.5) * 2;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(pointerLoop);
    }, { passive: true });
  }

  /* ===== Navigation ===== */
  const goToScene = (index) => {
    const target = clamp(index, 0, 5);
    const behavior = reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (reduceMotion) {
      if (scenes[target]) scenes[target].scrollIntoView({ behavior, block: 'start' });
      return;
    }
    window.scrollTo({ top: (target / 5) * maxScroll, behavior });
  };

  /* ===== Keyboard scene navigation ===== */
  if (!reduceMotion) {
    document.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.target && event.target.closest('input, select, textarea, button, a')) return;

      const currentScene = clamp(Math.round(targetP), 0, 5);
      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        goToScene(currentScene + 1);
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        goToScene(currentScene - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goToScene(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goToScene(5);
      }
    });
  }

  /* ===== Dialogs ===== */
  const typeSelect = document.getElementById('f-tipo');
  const messageField = document.getElementById('f-mensaje');

  const openDialog = (dialog, trigger) => {
    if (!dialog || dialog.open) return;
    if (trigger && dialog.id === 'contact-dialog') {
      const projectType = trigger.dataset.projectType;
      const projectRef = trigger.dataset.projectRef;
      if (projectType && typeSelect) {
        typeSelect.value = projectType;
        typeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (projectRef && messageField && !messageField.value.trim()) {
        messageField.value = `Me interesa una obra similar a ${projectRef}. `;
      }
    }
    document.querySelectorAll('dialog[open]').forEach((other) => {
      if (other !== dialog) other.close();
    });
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    const first = dialog.querySelector('[autofocus]') || dialog.querySelector('input, select, textarea, button');
    if (first) {
      requestAnimationFrame(() => {
        try {
          first.focus({ preventScroll: true });
        } catch {
          first.focus();
        }
      });
    }
  };

  document.addEventListener('click', (event) => {
    const go = event.target.closest('[data-goto]');
    if (go) {
      event.preventDefault();
      goToScene(Number(go.dataset.goto));
      return;
    }

    const opener = event.target.closest('[data-open]');
    if (opener) {
      event.preventDefault();
      openDialog(document.getElementById(opener.dataset.open), opener);
      return;
    }

    const closer = event.target.closest('[data-close]');
    if (closer) {
      event.preventDefault();
      const dialog = closer.closest('dialog');
      if (dialog) dialog.close();
    }
  });

  /* Light dismiss fallback for browsers without closedby support. */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutside(event, dialog);
      });
      dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutside(event, dialog)) dialog.close();
      });
    });
  }

  /* ===== Deterministic screenshot-ready hook ===== */
  if (isScreenshot) {
    const visibleImagesReady = () => {
      const imgs = Array.from(document.querySelectorAll('.scene.is-active img, .reduce-motion .scene img, .site-header.is-visible img'));
      return Promise.all(imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
          window.setTimeout(resolve, 4000);
        });
      }));
    };
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    Promise.all([visibleImagesReady(), fontsReady]).then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.body.id = 'screenshot-ready';
        });
      });
    });
  }

  /* ===== Contact form & ARIA validation sync ===== */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const WHATSAPP_NUMBER = '50370000000';
  const CONTACT_EMAIL = 'proyectos@cegre.com.sv';

  if (form) {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(error); }, 500);
    };

    const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      const invalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : el.classList.contains('user-invalid-fallback');
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

    if (!supportsUserInvalid) {
      const updateFallback = (input, announce = false) => {
        const isValid = input.validity.valid;
        input.classList.toggle('user-invalid-fallback', !isValid);
        input.classList.toggle('user-valid-fallback', isValid);
        syncAria(input, announce);
      };
      form.addEventListener('blur', (e) => {
        const input = e.target;
        if (!input.checkValidity) return;
        const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(input, state);
        if (state.hasInteracted) updateFallback(input, true);
      }, true);
      form.addEventListener('input', (e) => {
        const input = e.target;
        if (!input.checkValidity) return;
        const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        dirtyState.set(input, state);
        if (state.hasBlurred) updateFallback(input, false);
      });
      form.addEventListener('change', (e) => {
        const input = e.target;
        if (!input.checkValidity) return;
        const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
        state.hasInteracted = true;
        dirtyState.set(input, state);
        if (state.hasBlurred) updateFallback(input, true);
      }, true);
      form.addEventListener('invalid', (e) => {
        const input = e.target;
        dirtyState.set(input, { hasInteracted: true, hasBlurred: true });
        updateFallback(input, true);
      }, true);
    } else {
      form.addEventListener('blur', (e) => syncAria(e.target, true), true);
      form.addEventListener('input', (e) => {
        if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
      });
      form.addEventListener('change', (e) => syncAria(e.target, true), true);
      form.addEventListener('invalid', (e) => {
        syncAria(e.target, true);
      }, true);
    }

    form.addEventListener('reset', () => {
      setTimeout(() => {
        [...form.elements].forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    }, true);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const name = String(data.get('nombre') || '').trim();
      const phone = String(data.get('telefono') || '').trim();
      const email = String(data.get('correo') || '').trim();
      const type = String(data.get('tipo') || '').trim();
      const message = String(data.get('mensaje') || '').trim();
      const channel = event.submitter && event.submitter.dataset.channel;

      const lines = [
        `Nombre: ${name}`,
        `Teléfono: ${phone}`,
        `Correo: ${email}`,
        `Tipo de proyecto: ${type}`,
        message ? `Mensaje: ${message}` : '',
      ].filter(Boolean);

      if (channel === 'wa') {
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola Cegre, quiero cotizar una obra.\n\n${lines.join('\n')}`)}`;
        window.open(url, '_blank', 'noopener');
        if (formStatus) formStatus.textContent = 'Abrimos WhatsApp con tu mensaje listo para enviar.';
      } else {
        const subject = `Solicitud de cotización: ${type || 'proyecto'}`;
        const body = `Hola Cegre, quiero cotizar una obra.\n\n${lines.join('\n')}`;
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        if (formStatus) formStatus.textContent = 'Abrimos tu correo con el mensaje listo para enviar.';
      }
    });
  }
})();
