/* soft riot — interactions */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- palette ---------- */

  const THEME_COLORS = {
    marshmallow: "#1a0f1e",
    mint: "#0e1a16",
    cherry: "#1a0a0f",
    midnight: "#0d1026"
  };

  const swatches = Array.from(document.querySelectorAll(".swatch"));
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function setTheme(name) {
    if (!THEME_COLORS[name]) return;
    root.dataset.theme = name;
    swatches.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.theme === name));
    });
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[name]);
  }

  try {
    const saved = localStorage.getItem("soft-riot-theme");
    if (saved && THEME_COLORS[saved]) setTheme(saved);
  } catch (error) { /* storage may be disabled */ }

  swatches.forEach((button) => {
    button.addEventListener("click", () => {
      setTheme(button.dataset.theme);
      try { localStorage.setItem("soft-riot-theme", button.dataset.theme); } catch (error) {}
    });
  });

  /* ---------- clock ---------- */

  const clock = document.querySelector("[data-clock]");
  if (clock) {
    const tick = () => {
      clock.textContent = new Date().toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit"
      });
    };
    tick();
    setInterval(tick, 20000);
  }

  /* ---------- reveal on scroll ---------- */

  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-in"));
  }

  // gentle stagger inside repeated groups
  document.querySelectorAll(".principles li, .gallery .shot").forEach((item, index) => {
    item.style.transitionDelay = `${(index % 4) * 70}ms`;
  });

  /* ---------- compliment machine ---------- */

  const compliments = [
    "Ты выглядишь как человек, которому идёт быть собой.",
    "Твоя уверенность — лучший аксессуар в этом сезоне.",
    "Сегодня ты — редкий экземпляр, и это официально.",
    "В тебе достаточно мягкости, чтобы не доказывать свою твёрдость.",
    "Ты не опоздал. Ты просто в своём темпе.",
    "Худи тебе идёт. И вообще всё, что ты выбираешь сам.",
    "Ты — не «слишком». Ты — ровно столько, сколько нужно.",
    "У тебя отличный вкус. Даже когда ты его прячешь.",
    "Ты умеешь быть нежным и не извиняться за это. Это сила.",
    "С тобой этот сайт стал заметно симпатичнее.",
    "Ты справляешься лучше, чем сам думаешь.",
    "Если мягкость — это суперсила, у тебя максимальный уровень."
  ];

  const complimentBox = document.querySelector(".compliment");
  const complimentText = document.querySelector("[data-compliment]");
  const complimentButton = document.querySelector("[data-get-compliment]");
  let lastCompliment = -1;
  let typingTimer = null;

  function nextCompliment() {
    if (!complimentText) return;
    if (typingTimer) clearInterval(typingTimer);

    let index = Math.floor(Math.random() * compliments.length);
    if (index === lastCompliment) index = (index + 1) % compliments.length;
    lastCompliment = index;
    const phrase = compliments[index];

    complimentBox && complimentBox.classList.add("is-typing");
    complimentText.textContent = "";

    if (reduceMotion.matches) {
      complimentText.textContent = phrase;
      complimentBox && complimentBox.classList.remove("is-typing");
      return;
    }

    let cursor = 0;
    typingTimer = setInterval(() => {
      cursor += 1;
      complimentText.textContent = phrase.slice(0, cursor);
      if (cursor >= phrase.length) {
        clearInterval(typingTimer);
        typingTimer = null;
        complimentBox && complimentBox.classList.remove("is-typing");
      }
    }, 26);
  }

  complimentButton && complimentButton.addEventListener("click", nextCompliment);

  /* ---------- fake club form ---------- */

  const form = document.querySelector(".join");
  const input = form && form.querySelector("input");
  const thanks = document.querySelector("[data-thanks]");
  const note = document.querySelector("[data-note]");

  if (form && thanks) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!input) return;
      if (!input.checkValidity() || input.value.trim() === "") {
        input.reportValidity();
        return;
      }
      form.hidden = true;
      if (note) note.hidden = true;
      thanks.hidden = false;
      thanks.setAttribute("tabindex", "-1");
      thanks.focus({ preventScroll: true });
    });
  }

  /* ---------- card tilt ---------- */

  if (window.matchMedia("(pointer: fine)").matches && !reduceMotion.matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- cursor sparkles ---------- */

  if (window.matchMedia("(pointer: fine)").matches && !reduceMotion.matches) {
    let last = 0;
    window.addEventListener("pointermove", (event) => {
      const now = performance.now();
      if (now - last < 90) return;
      last = now;
      if (document.querySelectorAll(".sparkle").length > 24) return;

      const spark = document.createElement("span");
      spark.className = "sparkle";
      spark.setAttribute("aria-hidden", "true");
      spark.textContent = Math.random() > 0.45 ? "♡" : "✦";
      spark.style.left = `${event.clientX}px`;
      spark.style.top = `${event.clientY}px`;
      spark.style.fontSize = `${10 + Math.random() * 9}px`;
      spark.style.setProperty("--dx", `${(Math.random() * 44 - 22).toFixed(0)}px`);
      document.body.appendChild(spark);
      window.setTimeout(() => spark.remove(), 900);
    }, { passive: true });
  }
})();
