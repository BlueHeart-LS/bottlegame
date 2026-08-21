(function () {
  let context = null;
  let unlocked = false;

  function getContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      return null;
    }
    if (!context) {
      context = new AudioContext();
    }
    return context;
  }

  async function unlock() {
    const audioContext = getContext();
    if (!audioContext) {
      return;
    }
    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }
    unlocked = true;
  }

  function playTone({ frequency, duration, type = "sine", gain = 0.08, slideTo = null, delay = 0 }) {
    const audioContext = getContext();
    if (!audioContext || !unlocked || !window.WaterSortGame?.state.soundEnabled) {
      return;
    }

    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    }

    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function play(name) {
    const sounds = {
      tap() {
        playTone({ frequency: 520, slideTo: 760, duration: 0.07, type: "triangle", gain: 0.045 });
      },
      button() {
        playTone({ frequency: 420, slideTo: 560, duration: 0.08, type: "triangle", gain: 0.04 });
      },
      pour() {
        playTone({ frequency: 260, slideTo: 190, duration: 0.22, type: "sawtooth", gain: 0.028 });
        playTone({ frequency: 740, slideTo: 520, duration: 0.12, type: "sine", gain: 0.025, delay: 0.04 });
      },
      invalid() {
        playTone({ frequency: 150, slideTo: 95, duration: 0.16, type: "square", gain: 0.035 });
      },
      hint() {
        playTone({ frequency: 660, duration: 0.08, type: "sine", gain: 0.04 });
        playTone({ frequency: 990, duration: 0.1, type: "sine", gain: 0.035, delay: 0.07 });
      },
      complete() {
        [523, 659, 784, 1046].forEach((frequency, index) => {
          playTone({ frequency, duration: 0.16, type: "triangle", gain: 0.045, delay: index * 0.08 });
        });
      }
    };

    sounds[name]?.();
  }

  window.WaterSortAudio = {
    unlock,
    play
  };
})();
