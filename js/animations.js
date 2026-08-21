(function () {
  const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

  window.WaterSortAnimations = {
    async pour(fromIndex, toIndex, color) {
      const from = document.querySelector(`[data-bottle-index="${fromIndex}"]`);
      const to = document.querySelector(`[data-bottle-index="${toIndex}"]`);
      if (!from || !to) {
        return;
      }

      const direction = toIndex < fromIndex ? "pouring-left" : "pouring-right";
      from.classList.add(direction);
      this.stream(from, to, color);
      await wait(360);
      from.classList.remove(direction);
      await wait(80);
    },

    stream(from, to, color) {
      const fromRect = from.getBoundingClientRect();
      const toRect = to.getBoundingClientRect();
      const stream = document.createElement("span");
      const startX = fromRect.left + fromRect.width / 2;
      const startY = fromRect.top + fromRect.height * 0.22;
      const endX = toRect.left + toRect.width / 2;
      const endY = toRect.top + toRect.height * 0.26;
      const distance = Math.hypot(endX - startX, endY - startY);
      const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;

      stream.className = "pour-stream";
      stream.style.left = `${startX}px`;
      stream.style.top = `${startY}px`;
      stream.style.width = `${Math.max(44, distance)}px`;
      stream.style.background = color || "#6ee7ff";
      stream.style.setProperty("--angle", `${angle}deg`);
      document.body.appendChild(stream);
      window.setTimeout(() => stream.remove(), 380);
    },

    invalid(index) {
      const bottle = document.querySelector(`[data-bottle-index="${index}"]`);
      if (!bottle) {
        return;
      }
      bottle.classList.remove("invalid");
      void bottle.offsetWidth;
      bottle.classList.add("invalid");
    },

    hint(fromIndex, toIndex) {
      [fromIndex, toIndex].forEach((index) => {
        const bottle = document.querySelector(`[data-bottle-index="${index}"]`);
        if (!bottle) {
          return;
        }
        bottle.classList.remove("hint");
        void bottle.offsetWidth;
        bottle.classList.add("hint");
      });
    },

    complete() {
      document.querySelectorAll(".bottle-button").forEach((bottle, index) => {
        window.setTimeout(() => {
          bottle.classList.add("complete-pop");
        }, index * 70);
      });
      this.confetti();
    },

    confetti() {
      const container = document.querySelector(".phone-frame") || document.body;
      for (let index = 0; index < 34; index += 1) {
        const particle = document.createElement("span");
        particle.className = "confetti";
        particle.style.left = `${15 + Math.random() * 70}%`;
        particle.style.top = `${28 + Math.random() * 22}%`;
        particle.style.setProperty("--dx", `${(Math.random() - 0.5) * 190}px`);
        particle.style.setProperty("--dy", `${80 + Math.random() * 180}px`);
        particle.style.setProperty("--spin", `${Math.random() * 420 - 210}deg`);
        particle.style.background = ["#ffd45d", "#ff6fc9", "#37e3e8", "#a45dff", "#49e28a"][index % 5];
        container.appendChild(particle);
        window.setTimeout(() => particle.remove(), 950);
      }
    }
  };
})();
