(function () {
  const CAPACITY = 4;
  const COLOR_KEYS = ["ruby", "amber", "lemon", "mint", "aqua", "sky", "violet", "rose"];
  const LEVEL_MILESTONES = [
    { colorCount: 3, emptyCount: 2, scrambleMoves: 10 },
    { colorCount: 4, emptyCount: 2, scrambleMoves: 14 },
    { colorCount: 4, emptyCount: 2, scrambleMoves: 18 },
    { colorCount: 5, emptyCount: 2, scrambleMoves: 22 },
    { colorCount: 5, emptyCount: 2, scrambleMoves: 28 },
    { colorCount: 6, emptyCount: 2, scrambleMoves: 34 },
    { colorCount: 6, emptyCount: 2, scrambleMoves: 42 },
    { colorCount: 7, emptyCount: 2, scrambleMoves: 50 },
    { colorCount: 7, emptyCount: 3, scrambleMoves: 58 },
    { colorCount: 8, emptyCount: 3, scrambleMoves: 70 }
  ];

  function getLevelConfig(levelIndex) {
    const milestone = LEVEL_MILESTONES[Math.min(levelIndex, LEVEL_MILESTONES.length - 1)];
    const extraDifficulty = Math.max(0, levelIndex - LEVEL_MILESTONES.length + 1);

    return {
      colorCount: milestone.colorCount,
      emptyCount: milestone.emptyCount + Math.min(1, Math.floor(extraDifficulty / 18)),
      scrambleMoves: milestone.scrambleMoves + extraDifficulty * 5
    };
  }

  function createRng(seed) {
    let value = seed >>> 0;
    return function random() {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function cloneBottles(bottles) {
    return bottles.map((bottle) => bottle.slice());
  }

  function getTopColor(bottle) {
    return bottle.length ? bottle[bottle.length - 1] : null;
  }

  function isCompleteBottle(bottle) {
    return bottle.length === CAPACITY && bottle.every((color) => color === bottle[0]);
  }

  function isSolved(bottles) {
    return bottles.every((bottle) => bottle.length === 0 || isCompleteBottle(bottle));
  }

  function hasStartingCompleteBottle(bottles) {
    return bottles.some(isCompleteBottle);
  }

  function countEmptyBottles(bottles) {
    return bottles.filter((bottle) => bottle.length === 0).length;
  }

  function getReverseMoves(bottles, previousMove) {
    const moves = [];

    for (let fromIndex = 0; fromIndex < bottles.length; fromIndex += 1) {
      const from = bottles[fromIndex];
      const color = getTopColor(from);
      if (!color) {
        continue;
      }

      let runLength = 0;
      for (let index = from.length - 1; index >= 0 && from[index] === color; index -= 1) {
        runLength += 1;
      }

      for (let amount = 1; amount <= runLength; amount += 1) {
        const remaining = from.slice(0, from.length - amount);
        const remainingTop = getTopColor(remaining);
        if (remainingTop !== null && remainingTop !== color) {
          continue;
        }

        for (let toIndex = 0; toIndex < bottles.length; toIndex += 1) {
          if (fromIndex === toIndex || bottles[toIndex].length + amount > CAPACITY) {
            continue;
          }
          if (previousMove && previousMove.fromIndex === toIndex && previousMove.toIndex === fromIndex) {
            continue;
          }
          moves.push({ fromIndex, toIndex, amount });
        }
      }
    }

    return moves;
  }

  function applyReverseMove(bottles, move) {
    const from = bottles[move.fromIndex];
    const to = bottles[move.toIndex];
    for (let index = 0; index < move.amount; index += 1) {
      to.push(from.pop());
    }
  }

  function countLegalMoves(bottles) {
    let count = 0;
    for (let fromIndex = 0; fromIndex < bottles.length; fromIndex += 1) {
      for (let toIndex = 0; toIndex < bottles.length; toIndex += 1) {
        const source = bottles[fromIndex];
        const target = bottles[toIndex];
        if (
          fromIndex !== toIndex &&
          source.length > 0 &&
          target.length < CAPACITY &&
          (target.length === 0 || getTopColor(source) === getTopColor(target))
        ) {
          count += 1;
        }
      }
    }
    return count;
  }

  function createSolvedBottles(colorCount, emptyCount) {
    const bottles = [];
    for (let index = 0; index < colorCount; index += 1) {
      bottles.push(Array(CAPACITY).fill(COLOR_KEYS[index]));
    }
    for (let index = 0; index < emptyCount; index += 1) {
      bottles.push([]);
    }
    return bottles;
  }

  function generateBottles(config, seed) {
    for (let attempt = 0; attempt < 90; attempt += 1) {
      const random = createRng(seed + attempt * 9973);
      const bottles = createSolvedBottles(config.colorCount, config.emptyCount);
      let previousMove = null;

      for (let step = 0; step < config.scrambleMoves; step += 1) {
        const moves = getReverseMoves(bottles, previousMove);
        if (moves.length === 0) {
          break;
        }
        const move = moves[Math.floor(random() * moves.length)];
        applyReverseMove(bottles, move);
        previousMove = move;
      }

      if (
        !isSolved(bottles) &&
        !hasStartingCompleteBottle(bottles) &&
        countEmptyBottles(bottles) >= config.emptyCount &&
        countLegalMoves(bottles) > 0
      ) {
        return bottles;
      }
    }

    return distributeFallback(config, seed);
  }

  function distributeFallback(config, seed) {
    const random = createRng(seed);
    const pool = [];

    COLOR_KEYS.slice(0, config.colorCount).forEach((color) => {
      for (let index = 0; index < CAPACITY; index += 1) {
        pool.push(color);
      }
    });

    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    }

    const bottles = [];
    for (let index = 0; index < config.colorCount; index += 1) {
      bottles.push(pool.slice(index * CAPACITY, index * CAPACITY + CAPACITY));
    }
    for (let index = 0; index < config.emptyCount; index += 1) {
      bottles.push([]);
    }

    return hasStartingCompleteBottle(bottles) ? distributeFallback(config, seed + 1) : bottles;
  }

  const sessionSeed = Date.now() % 1000000;
  const levelCache = new Map();

  function createWaterSortLevel(levelIndex) {
    const normalizedIndex = Math.max(0, levelIndex);

    if (!levelCache.has(normalizedIndex)) {
      const config = getLevelConfig(normalizedIndex);
      levelCache.set(normalizedIndex, {
        id: normalizedIndex + 1,
        bottles: generateBottles(config, sessionSeed + normalizedIndex * 7919)
      });
    }

    return {
      id: normalizedIndex + 1,
      bottles: cloneBottles(levelCache.get(normalizedIndex).bottles)
    };
  }

  window.getWaterSortLevelConfig = getLevelConfig;
  window.createWaterSortLevel = createWaterSortLevel;
  window.WATER_SORT_COLORS = {
    ruby: "#ff4f74",
    amber: "#ff9f36",
    lemon: "#ffe75f",
    mint: "#49e28a",
    aqua: "#37e3e8",
    sky: "#4f8dff",
    violet: "#a45dff",
    rose: "#ff6fc9"
  };
})();
