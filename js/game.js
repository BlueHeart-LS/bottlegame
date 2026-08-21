(function () {
  const CAPACITY = 4;

  const cloneBottles = (bottles) => bottles.map((bottle) => bottle.slice());

  const state = {
    levelIndex: 0,
    bottles: [],
    selectedBottleIndex: null,
    moveHistory: [],
    coins: 1000,
    hints: 3,
    soundEnabled: true,
    isAnimating: false,
    isComplete: false
  };

  function getTopColor(bottle) {
    return bottle.length ? bottle[bottle.length - 1] : null;
  }

  function getTopColorCount(bottle) {
    const topColor = getTopColor(bottle);
    if (!topColor) {
      return 0;
    }

    let count = 0;
    for (let index = bottle.length - 1; index >= 0; index -= 1) {
      if (bottle[index] !== topColor) {
        break;
      }
      count += 1;
    }
    return count;
  }

  function canPour(fromIndex, toIndex) {
    const source = state.bottles[fromIndex];
    const target = state.bottles[toIndex];

    if (!source || !target || fromIndex === toIndex) {
      return false;
    }
    if (source.length === 0 || target.length >= CAPACITY) {
      return false;
    }
    return target.length === 0 || getTopColor(source) === getTopColor(target);
  }

  function getPourAmount(fromIndex, toIndex) {
    if (!canPour(fromIndex, toIndex)) {
      return 0;
    }
    const source = state.bottles[fromIndex];
    const target = state.bottles[toIndex];
    return Math.min(getTopColorCount(source), CAPACITY - target.length);
  }

  function pour(fromIndex, toIndex) {
    const amount = getPourAmount(fromIndex, toIndex);
    if (!amount) {
      return false;
    }

    state.moveHistory.push({
      fromIndex,
      toIndex,
      amount,
      bottlesBefore: cloneBottles(state.bottles)
    });

    const source = state.bottles[fromIndex];
    const target = state.bottles[toIndex];
    for (let index = 0; index < amount; index += 1) {
      target.push(source.pop());
    }
    return true;
  }

  function undo() {
    const move = state.moveHistory.pop();
    if (!move) {
      return false;
    }
    state.bottles = cloneBottles(move.bottlesBefore);
    state.selectedBottleIndex = null;
    state.isComplete = false;
    return true;
  }

  function restartLevel() {
    loadLevel(state.levelIndex);
  }

  function checkWin() {
    return state.bottles.every((bottle) => {
      if (bottle.length === 0) {
        return true;
      }
      return bottle.length === CAPACITY && bottle.every((color) => color === bottle[0]);
    });
  }

  function loadLevel(levelIndex) {
    const normalizedIndex = Math.max(0, levelIndex);
    const level = window.createWaterSortLevel(normalizedIndex);
    state.levelIndex = normalizedIndex;
    state.bottles = cloneBottles(level.bottles);
    state.selectedBottleIndex = null;
    state.moveHistory = [];
    state.hints = 3;
    state.isAnimating = false;
    state.isComplete = false;
  }

  function findHint() {
    for (let fromIndex = 0; fromIndex < state.bottles.length; fromIndex += 1) {
      for (let toIndex = 0; toIndex < state.bottles.length; toIndex += 1) {
        if (canPour(fromIndex, toIndex)) {
          const source = state.bottles[fromIndex];
          const target = state.bottles[toIndex];
          const sourceIsComplete = source.length === CAPACITY && source.every((color) => color === source[0]);
          if (!sourceIsComplete || target.length > 0) {
            return { fromIndex, toIndex };
          }
        }
      }
    }
    return null;
  }

  window.WaterSortGame = {
    CAPACITY,
    state,
    getTopColor,
    getTopColorCount,
    canPour,
    getPourAmount,
    pour,
    undo,
    restartLevel,
    checkWin,
    loadLevel,
    findHint
  };
})();
