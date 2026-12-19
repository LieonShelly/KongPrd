
(() => {
  const deck = document.querySelector(".entry-arc");
  const home = deck.closest(".home");
  const cards = [...deck.querySelectorAll(".sample")];
  const lights = new Map([...home.querySelectorAll(".home-light")].map(light=>[light.dataset.designerCard,light]));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const count = cards.length;
  const wrap = (value, size) => ((value % size) + size) % size;
  let position = 1;
  let selected = 1;
  let confirmed = null;
  let autoplay = !fullFeatureDemo;
  let emphasis = 0;
  let frame = 0;
  let autoTimer;
  let gesture;
  let suppressClickUntil = 0;

  function paint(value, amount = emphasis) {
    emphasis = amount;
    position = value;
    const width = deck.clientWidth;
    cards.forEach((card, index) => {
      const offset = wrap(index - position + count / 2, count) - count / 2;
      const distance = Math.abs(offset);
      const theta = offset * .52;
      const fan = Math.sin(Math.PI * Math.min(distance, 1));
      const x = fullFeatureDemo
        ? Math.sign(offset) * width * (.078 * distance + .255 * fan)
          + (card.dataset.designerCard === "calm" ? 3 * Math.max(0, 1 - distance) : 0)
        : width * .60 * Math.sin(theta) / Math.sin(.52);
      const y = fullFeatureDemo ? 12 * distance + 3 * fan : 112 * (1 - Math.cos(theta));
      const scale = 1 - Math.min(distance, 1.5) * (fullFeatureDemo ? .07 : .19)
        + amount * Math.max(0, 1 - distance * 2) * (fullFeatureDemo ? 0 : .12);
      const roll = fullFeatureDemo ? offset * 4.5 : offset * 6;
      const pitch = fullFeatureDemo ? -offset * 11 - Math.sign(offset) * fan * 12 : -theta * 25;
      card.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) rotateY(${pitch}deg) rotateZ(${roll}deg) scale(${scale})`;
      const light = lights.get(card.dataset.designerCard);
      if(light){
        const weight = Math.max(0,1-distance);
        light.style.opacity = String(weight * weight * (3 - 2 * weight));
        light.style.setProperty("--light-x", `calc(55% + ${x * .86}px)`);
        light.style.setProperty("--light-y", `calc(52% + ${y}px)`);
      }
      card.style.zIndex = String(Math.round((2 - distance) * 100));
      card.style.opacity = String(Math.max(0, 1 - distance * .36 - Math.max(0, distance - .75) * 1.1));
      const detailVisibility = fullFeatureDemo ? Math.max(0, Math.min(1, (1.04 - distance) / .39)) : Math.max(0, 1 - distance * 3);
      card.style.setProperty("--copy-visibility",String(detailVisibility));
      card.style.pointerEvents = distance > 1.28 ? "none" : "";
      if(fullFeatureDemo){
        const rim = Math.max(0,1 - distance / .78);
        card.style.setProperty("--card-edge-alpha",String(.30 * rim));
        card.style.setProperty("--card-rim-alpha",String(.19 * rim));
        card.toggleAttribute("data-rear-card",distance >= .78);
      }
      card.toggleAttribute("data-confirmed",confirmed !== null && index === wrap(confirmed,count) && distance < .5);
    });
  }

  function schedule(delay = 4800) {
    clearTimeout(autoTimer);
    if (deck.hasAttribute("data-editing") || !autoplay || confirmed !== null || !home.classList.contains("active") || document.hidden || reducedMotion.matches ||
        gesture || deck.querySelector(":focus-visible")) return;
    autoTimer = setTimeout(() => settle(selected + 1), delay);
  }

  function settle(target, delay) {
    cancelAnimationFrame(frame);
    selected = target;
    deck.dataset.center = String(wrap(target, count));
    const targetEmphasis = confirmed === target ? 1 : 0;
    if (reducedMotion.matches || (Math.abs(position - target) < .001 && emphasis === targetEmphasis)) {
      paint(target,targetEmphasis);
      schedule(delay);
      return;
    }
    const origin = position;
    const startEmphasis = emphasis;
    const start = performance.now();
    const duration = fullFeatureDemo ? 290 + Math.min(1, Math.abs(target-origin)) * 330 : 520;
    function animate(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 4;
      paint(origin + (target - origin) * eased,startEmphasis + (targetEmphasis - startEmphasis) * eased);
      if (progress < 1) frame = requestAnimationFrame(animate);
      else schedule(delay);
    }
    frame = requestAnimationFrame(animate);
  }

  deck.addEventListener("pointerdown", event => {
    if (deck.hasAttribute("data-editing") || !event.isPrimary || event.button !== 0) return;
    clearTimeout(autoTimer);
    cancelAnimationFrame(frame);
    if (fullFeatureDemo) window.NylosCue.unlock();
    gesture = {id:event.pointerId, x:event.clientX, origin:position, moved:false};
  });

  deck.addEventListener("pointermove", event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    if (!gesture.moved && Math.abs(dx) < 7) return;
    if (!gesture.moved) {
      gesture.moved = true;
      deck.setPointerCapture(event.pointerId);
    }
    confirmed = null;
    paint(gesture.origin - Math.max(-1.2, Math.min(1.2, dx / (deck.getBoundingClientRect().width * (fullFeatureDemo ? .44 : .60)))),0);
  });

  function finishGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    const {x, origin, moved} = gesture;
    gesture = undefined;
    const dx = event.clientX - x;
    if (moved) suppressClickUntil = performance.now() + 360;
    const target = moved && event.type === "pointerup" && Math.abs(dx) > 34
      ? Math.round(origin) - Math.sign(dx) : Math.round(position);
    if (fullFeatureDemo && moved && target !== Math.round(origin) && event.type === "pointerup") window.NylosCue.play("swipe");
    settle(target, 8000);
  }

  window.addEventListener("pointerup", finishGesture);
  window.addEventListener("pointercancel", finishGesture);
  deck.addEventListener("click", event => {
    const card = event.target.closest(".sample");
    const index = cards.indexOf(card);
    if (index < 0) return;
    if (performance.now() < suppressClickUntil && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const center = Math.round(position);
    if ((confirmed === center || event.target.closest(".entry-cta") || event.detail === 0) && index === wrap(center,count) && Math.abs(position - center) < .03) {
      clearTimeout(autoTimer);
      if (fullFeatureDemo) return;
      event.stopImmediatePropagation();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    confirmed = center + (wrap(index - center + 1, count) - 1);
    deck.dispatchEvent(new CustomEvent("workbench-picked",{detail:index}));
    settle(confirmed);
  }, true);

  deck.addEventListener("keydown", event => {
    if (deck.hasAttribute("data-editing") || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const next = selected + (event.key === "ArrowLeft" ? -1 : 1);
    confirmed = null;
    cards[wrap(next, count)].focus();
    settle(next, 8000);
  });
  deck.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) clearTimeout(autoTimer);
  });
  deck.addEventListener("focusout", () => setTimeout(() => schedule(8000), 0));
  deck.addEventListener("workbench-card",event => {
    const center = Math.round(position);
    confirmed = center + (wrap(event.detail - center + 1,count) - 1);
    settle(confirmed);
    if (deck.hasAttribute("data-editing")) {
      cancelAnimationFrame(frame);
      paint(confirmed,1);
    }
  });
  deck.addEventListener("workbench-edit-end",() => schedule());
  deck.addEventListener("workbench-demo-start",event => {
    const {index,autoplay:enabled} = event.detail;
    autoplay = enabled;
    settle(Number.isInteger(index) ? wrap(index,count) : 0);
  });
  deck.addEventListener("workbench-autoplay",event => {
    autoplay = event.detail;
    if (autoplay && !deck.hasAttribute("data-editing")) confirmed = null;
    settle(selected);
  });
  document.addEventListener("visibilitychange", () => schedule());
  reducedMotion.addEventListener("change", () => settle(selected));
  new ResizeObserver(() => paint(position)).observe(deck);
  new MutationObserver(() => {
    if (!home.classList.contains("active")) confirmed = null;
    settle(selected);
  }).observe(home, {attributes:true, attributeFilter:["class"]});
  paint(selected);
  settle(selected);
})();
