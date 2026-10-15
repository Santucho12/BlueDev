/* ============================================================
   INTRO CINEMATOGRÁFICA — orquestación de tiempos
   Replica el CinematicIntro de MENDO / ConsurWhite:
   - fondo con blur
   - el logo se revela con un wipe de izquierda a derecha
   - obliga a estar en el TOP del hero mientras corre
   - el contenido del hero (menos el fondo/foto) aparece al terminar
   Corre en cada carga de la página.
   ============================================================ */
(function () {
  const overlay = document.getElementById('cinematic-intro');
  if (!overlay) return;

  // Bloquear scroll y clavar el scroll arriba mientras corre la intro
  document.documentElement.classList.add('intro-active');
  document.body.classList.add('intro-active');
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  const forceTop = function () { window.scrollTo(0, 0); };
  forceTop();
  window.addEventListener('load', forceTop);
  // Reforzar el top durante toda la intro (por si el navegador restaura scroll)
  window.addEventListener('scroll', forceTop, { passive: false });

  // Detener Lenis (scroll suave) si ya existe
  const stopLenis = function () {
    if (window.__lenis && typeof window.__lenis.stop === 'function') {
      window.__lenis.scrollTo(0, { immediate: true });
      window.__lenis.stop();
    }
  };
  const startLenis = function () {
    if (window.__lenis && typeof window.__lenis.start === 'function') {
      window.__lenis.start();
    }
  };
  stopLenis();

  let tZoom, tHero, tExit, tDone, tUnlock, started = false;
  // Arrancar el dibujo recién cuando la página terminó de cargar y el hilo está libre:
  // así los scripts que se ejecutan al cargar no congelan los cuadros del trazo.
  const start = function () {
    if (started) return;
    started = true;
    // Doble rAF: pintar el estado oculto primero y luego disparar el wipe
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        overlay.classList.add('revealed');
      });
    });

    // La D se dibuja (CSS); al terminar vuela hasta la D grande del hero mientras el fondo se va
    const mark = overlay.querySelector('.intro-mark');

    // Nitidez: la D se dibuja ya al tamaño final (el de la D grande) y se muestra achicada;
    // al volar crece hasta scale(1), así nunca se estira una imagen chica.
    const pickTarget = function () {
      let t = document.querySelector('.hero-mark .hero-mark-main');
      if (!t || !t.getBoundingClientRect().width) t = document.querySelector('.navbar .logo-img');
      return t;
    };
    if (mark) {
      const t0 = pickTarget();
      const startW = Math.min(160, Math.max(110, window.innerWidth * 0.13));
      const finalW = t0 ? Math.max(t0.getBoundingClientRect().width, startW) : startW;
      mark.style.width = finalW + 'px';
      mark.style.height = finalW + 'px';
      mark.style.setProperty('--s0', String(startW / finalW));
    }
    tZoom = setTimeout(function () {
      const target = pickTarget();
      if (mark && target) {
        const a = mark.getBoundingClientRect();
        const t = target.getBoundingClientRect();
        const s = t.width / parseFloat(mark.style.width); // a tamaño real del SVG (sin la escala inicial)
        const dx = (t.left + t.width / 2) - (a.left + a.width / 2);
        const dy = (t.top + t.height / 2) - (a.top + a.height / 2);
        mark.style.setProperty('--fly', 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')');
      }
      overlay.classList.add('flying');
    }, 2150);

    tHero = setTimeout(function () {
      document.documentElement.classList.add('intro-done'); // entrada escalonada del hero
    }, 2400);

    tExit = setTimeout(function () {
      // cambio en el mismo frame: aparece la D del hero y se va la de la intro
      document.documentElement.classList.add('intro-landed');
      overlay.classList.add('exiting');
    }, 3250);

    tDone = setTimeout(function () {
      overlay.classList.add('done');
    }, 3550);

    // Bloqueo de scroll: se mantiene 1,3 s DESPUÉS de terminar la intro cinematográfica
    tUnlock = setTimeout(function () {
      window.removeEventListener('scroll', forceTop, { passive: false });
      document.documentElement.classList.remove('intro-active');
      document.body.classList.remove('intro-active');
      startLenis();
    }, 3450);

  };
  const whenIdle = function () {
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 400 });
    else setTimeout(start, 60);
  };
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
  setTimeout(start, 2500); // tope por si algún recurso tarda demasiado

  window.addEventListener('pagehide', function () {
    clearTimeout(tZoom);
    clearTimeout(tHero);
    clearTimeout(tExit);
    clearTimeout(tDone);
    clearTimeout(tUnlock);
  });
})();
