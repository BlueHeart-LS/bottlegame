(function () {
  const game = window.WaterSortGame;
  const animations = window.WaterSortAnimations;
  const audio = window.WaterSortAudio;
  const colors = window.WATER_SORT_COLORS;

  const elements = {
    bottleGrid: document.getElementById("bottleGrid"),
    coinCount: document.getElementById("coinCount"),
    levelTitle: document.getElementById("levelTitle"),
    undoButton: document.getElementById("undoButton"),
    hintButton: document.getElementById("hintButton"),
    hintCount: document.getElementById("hintCount"),
    restartButton: document.getElementById("restartButton"),
    nextButton: document.getElementById("nextButton"),
    settingsButton: document.getElementById("settingsButton"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettingsButton: document.getElementById("closeSettingsButton"),
    modalRestartButton: document.getElementById("modalRestartButton"),
    soundButton: document.getElementById("soundButton"),
    completeModal: document.getElementById("completeModal"),
    completeText: document.getElementById("completeText"),
    completeNextButton: document.getElementById("completeNextButton"),
    completeReplayButton: document.getElementById("completeReplayButton")
  };

  function getColumnCount(bottleCount) {
    if (bottleCount <= 5) {
      return bottleCount;
    }
    if (bottleCount <= 8) {
      return 4;
    }
    return 4;
  }

  function renderBottle(bottle, index) {
    const button = document.createElement("button");
    button.className = "bottle-button";
    button.type = "button";
    button.dataset.bottleIndex = String(index);
    button.setAttribute("aria-label", `Bottle ${index + 1}, ${bottle.length} of ${game.CAPACITY} filled`);

    if (game.state.selectedBottleIndex === index) {
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
    } else {
      button.setAttribute("aria-pressed", "false");
    }

    const bottleShape = document.createElement("span");
    bottleShape.className = "bottle";

    const liquidStack = document.createElement("span");
    liquidStack.className = "liquid-stack";
    bottle.forEach((colorName) => {
      const layer = document.createElement("span");
      layer.className = "liquid-layer";
      layer.style.setProperty("--liquid", colors[colorName]);
      liquidStack.appendChild(layer);
    });

    bottleShape.appendChild(liquidStack);
    button.appendChild(bottleShape);
    button.addEventListener("click", () => selectBottle(index));
    return button;
  }

  function renderGame() {
    const bottleCount = game.state.bottles.length;
    elements.bottleGrid.style.setProperty("--columns", String(getColumnCount(bottleCount)));
    elements.bottleGrid.replaceChildren(...game.state.bottles.map(renderBottle));
    elements.coinCount.textContent = String(game.state.coins);
    elements.levelTitle.textContent = `Level ${game.state.levelIndex + 1}`;
    elements.hintCount.textContent = String(game.state.hints);
    elements.undoButton.disabled = game.state.moveHistory.length === 0 || game.state.isAnimating;
    elements.hintButton.disabled = game.state.hints <= 0 || game.state.isAnimating || game.state.isComplete;
  }

  async function selectBottle(index) {
    await audio.unlock();
    if (game.state.isAnimating || game.state.isComplete) {
      return;
    }

    const selected = game.state.selectedBottleIndex;
    if (selected === null) {
      if (game.state.bottles[index].length === 0) {
        animations.invalid(index);
        audio.play("invalid");
        return;
      }
      audio.play("tap");
      game.state.selectedBottleIndex = index;
      renderGame();
      return;
    }

    if (selected === index) {
      audio.play("tap");
      game.state.selectedBottleIndex = null;
      renderGame();
      return;
    }

    if (!game.canPour(selected, index)) {
      game.state.selectedBottleIndex = null;
      renderGame();
      animations.invalid(index);
      audio.play("invalid");
      return;
    }

    const pourColor = colors[game.getTopColor(game.state.bottles[selected])];
    game.state.isAnimating = true;
    renderGame();
    audio.play("pour");
    await animations.pour(selected, index, pourColor);
    game.pour(selected, index);
    game.state.selectedBottleIndex = null;
    game.state.isAnimating = false;
    renderGame();

    if (game.checkWin()) {
      completeLevel();
    }
  }

  function completeLevel() {
    game.state.isComplete = true;
    elements.completeText.textContent = "Ready for the next puzzle?";
    elements.completeModal.classList.remove("hidden");
    audio.play("complete");
    animations.complete();
  }

  function closeSettings() {
    elements.settingsModal.classList.add("hidden");
  }

  function openSettings() {
    elements.soundButton.textContent = `Sound: ${game.state.soundEnabled ? "ON" : "OFF"}`;
    elements.settingsModal.classList.remove("hidden");
  }

  function nextLevel() {
    audio.play("button");
    elements.completeModal.classList.add("hidden");
    game.loadLevel(game.state.levelIndex + 1);
    renderGame();
  }

  elements.undoButton.addEventListener("click", async () => {
    await audio.unlock();
    if (game.state.isAnimating || game.undo() === false) {
      return;
    }
    audio.play("button");
    elements.completeModal.classList.add("hidden");
    renderGame();
  });

  elements.restartButton.addEventListener("click", async () => {
    await audio.unlock();
    audio.play("button");
    game.restartLevel();
    elements.completeModal.classList.add("hidden");
    renderGame();
  });

  elements.nextButton.addEventListener("click", async () => {
    await audio.unlock();
    nextLevel();
  });

  elements.hintButton.addEventListener("click", async () => {
    await audio.unlock();
    if (game.state.hints <= 0 || game.state.isAnimating) {
      return;
    }
    const hint = game.findHint();
    if (!hint) {
      animations.invalid(0);
      audio.play("invalid");
      return;
    }
    game.state.hints -= 1;
    renderGame();
    audio.play("hint");
    animations.hint(hint.fromIndex, hint.toIndex);
  });

  elements.settingsButton.addEventListener("click", async () => {
    await audio.unlock();
    audio.play("button");
    openSettings();
  });
  elements.closeSettingsButton.addEventListener("click", () => {
    audio.play("button");
    closeSettings();
  });
  elements.settingsModal.addEventListener("click", (event) => {
    if (event.target === elements.settingsModal) {
      closeSettings();
    }
  });

  elements.modalRestartButton.addEventListener("click", () => {
    audio.play("button");
    game.restartLevel();
    closeSettings();
    renderGame();
  });

  elements.soundButton.addEventListener("click", () => {
    audio.play("button");
    game.state.soundEnabled = !game.state.soundEnabled;
    elements.soundButton.textContent = `Sound: ${game.state.soundEnabled ? "ON" : "OFF"}`;
  });

  elements.completeNextButton.addEventListener("click", nextLevel);
  elements.completeReplayButton.addEventListener("click", () => {
    audio.play("button");
    elements.completeModal.classList.add("hidden");
    game.restartLevel();
    renderGame();
  });

  window.renderGame = renderGame;
  window.selectBottle = selectBottle;

  game.loadLevel(0);
  renderGame();
})();
