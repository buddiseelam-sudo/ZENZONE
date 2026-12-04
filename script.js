
"use strict";

/* =====================================
   ZENZONE - COMPLETE JAVASCRIPT
   ===================================== */

const $ = (id) => document.getElementById(id);

function listen(id, event, callback) {
  const element = $(id);
  if (element) element.addEventListener(event, callback);
}

/* =====================================
   1. BOX BREATHING
   ===================================== */

const breathingPhases = [
  { name: "INHALE", message: "Breathe in slowly...", className: "inhale" },
  { name: "HOLD", message: "Hold your breath gently...", className: "hold" },
  { name: "EXHALE", message: "Breathe out slowly...", className: "exhale" },
  { name: "HOLD", message: "Rest before your next breath...", className: "hold" }
];

let breathInterval = null;
let breathPhase = 0;
let breathSeconds = 4;

function showBreath() {
  const phase = breathingPhases[breathPhase];

  if ($("breathWord")) $("breathWord").textContent = phase.name;
  if ($("breathInstruction")) $("breathInstruction").textContent = phase.message;
  if ($("breathCountdown")) $("breathCountdown").textContent = breathSeconds + " seconds";

  if ($("breathCircle")) {
    $("breathCircle").className = "breath-circle " + phase.className;
  }
}

function stopBreathing() {
  clearInterval(breathInterval);
  breathInterval = null;

  if ($("breathWord")) $("breathWord").textContent = "READY";
  if ($("breathInstruction")) $("breathInstruction").textContent = "Your peaceful moment awaits.";
  if ($("breathCountdown")) $("breathCountdown").textContent = "4 · 4 · 4 · 4";
  if ($("breathCircle")) $("breathCircle").className = "breath-circle";
}

listen("breathStart", "click", () => {
  stopBreathing();

  breathPhase = 0;
  breathSeconds = 4;
  showBreath();

  breathInterval = setInterval(() => {
    breathSeconds--;

    if (breathSeconds <= 0) {
      breathPhase = (breathPhase + 1) % breathingPhases.length;
      breathSeconds = 4;
    }

    showBreath();
  }, 1000);
});

listen("breathStop", "click", stopBreathing);


/* =====================================
   2. 5-4-3-2-1 SOS GROUNDING EXERCISE
   ===================================== */

const groundingSteps = [
  {
    title: "5 things you can SEE",
    message: "Look around. Silently name five things you can see."
  },
  {
    title: "4 things you can FEEL",
    message: "Notice four things you can physically feel, such as your feet, clothing or the chair."
  },
  {
    title: "3 things you can HEAR",
    message: "Pause and identify three sounds around you."
  },
  {
    title: "2 things you can SMELL",
    message: "Gently notice two scents in your surroundings."
  },
  {
    title: "1 thing you can TASTE",
    message: "Notice one taste in your mouth, or take a sip of water."
  },
  {
    title: "YOU ARE HERE",
    message: "Take one comfortable breath. You have completed your grounding exercise."
  }
];

let sosInterval = null;
let sosRemaining = 120;
let sosStep = 0;

function updateSOS() {
  if ($("sosTimer")) {
    const minutes = Math.floor(sosRemaining / 60);
    const seconds = sosRemaining % 60;

    $("sosTimer").textContent =
      String(minutes).padStart(2, "0") + ":" +
      String(seconds).padStart(2, "0");
  }

  if ($("sosMessage")) {
    $("sosMessage").textContent = groundingSteps[sosStep].message;
  }

  if ($("groundingProgress")) {
    $("groundingProgress").textContent =
      "Step " + (sosStep + 1) + " of 6 · " +
      groundingSteps[sosStep].title;
  }
}

function stopSOS(reset = false) {
  clearInterval(sosInterval);
  sosInterval = null;

  if (reset) {
    sosRemaining = 120;
    sosStep = 0;
  }
}

listen("sosStart", "click", () => {
  stopSOS(true);
  updateSOS();

  sosInterval = setInterval(() => {
    sosRemaining--;

    const elapsed = 120 - sosRemaining;
    sosStep = Math.min(5, Math.floor(elapsed / 20));

    updateSOS();

    if (sosRemaining <= 0) {
      stopSOS();

      $("sosMessage").textContent =
        "You completed the 5-4-3-2-1 grounding exercise. Well done for taking care of yourself! 🌿";

      $("groundingProgress").textContent =
        "Completed · You are present";
    }
  }, 1000);
});

listen("sosStop", "click", () => {
  stopSOS();

  $("sosMessage").textContent =
    "Your grounding exercise is paused. Restart whenever you are ready.";
});


/* =====================================
   3. NATURE SOUND GENERATOR
   ===================================== */

let audioContext = null;
let soundGain = null;
let soundSource = null;
let soundPlaying = false;

async function playNatureSound(type) {
  stopNatureSound();

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("Your browser does not support audio.");
  }

  audioContext = new AudioContextClass();
  await audioContext.resume();

  soundGain = audioContext.createGain();

  const volume = Number($("volume")?.value || 35) / 100;
  soundGain.gain.value = volume * 0.18;
  soundGain.connect(audioContext.destination);

  if (type === "forest") {
    const frequencies = [880, 1174, 988, 1320];

    frequencies.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.value = 0.025;

      oscillator.connect(gain);
      gain.connect(soundGain);

      oscillator.start(audioContext.currentTime + index * 0.6);

      if (!soundSource) soundSource = [];
      soundSource.push(oscillator, gain);
    });
  } else {
    const bufferLength = audioContext.sampleRate * 3;
    const buffer = audioContext.createBuffer(
      1,
      bufferLength,
      audioContext.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferLength; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();

    source.buffer = buffer;
    source.loop = true;

    filter.type = type === "wind" ? "lowpass" :
      type === "white" ? "highpass" : "lowpass";

    filter.frequency.value =
      type === "wind" ? 350 :
      type === "white" ? 1600 : 1100;

    source.connect(filter);
    filter.connect(soundGain);
    source.start();

    soundSource = [source, filter];
  }

  soundPlaying = true;
}

function stopNatureSound() {
  if (Array.isArray(soundSource)) {
    soundSource.forEach(node => {
      try {
        if (typeof node.stop === "function") node.stop();
        node.disconnect();
      } catch (error) {
        // Node may already be stopped.
      }
    });
  }

  soundSource = null;
  soundPlaying = false;

  if (audioContext) {
    const oldContext = audioContext;
    audioContext = null;
    soundGain = null;
    oldContext.close().catch(() => {});
  }
}

listen("soundStart", "click", async () => {
  try {
    await playNatureSound($("soundChoice").value);
    $("soundStatus").textContent = "Nature sounds are playing. Relax and enjoy! 🌿";
  } catch (error) {
    $("soundStatus").textContent = error.message;
  }
});

listen("soundStop", "click", () => {
  stopNatureSound();
  $("soundStatus").textContent = "Nature sounds stopped.";
});

listen("soundChoice", "change", async () => {
  if (!soundPlaying) return;

  try {
    await playNatureSound($("soundChoice").value);
  } catch (error) {
    $("soundStatus").textContent = error.message;
  }
});

listen("volume", "input", () => {
  if (audioContext && soundGain) {
    soundGain.gain.setTargetAtTime(
      Number($("volume").value) / 100 * 0.18,
      audioContext.currentTime,
      0.08
    );
  }
});


/* =====================================
   4. MEDITATION TIMER
   ===================================== */

let meditationInterval = null;
let meditationRemaining = 120;

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;

  return String(minutes).padStart(2, "0") + ":" +
    String(remainingSeconds).padStart(2, "0");
}

function updateMeditationDisplay() {
  if ($("meditationTimer")) {
    $("meditationTimer").textContent =
      formatTime(meditationRemaining);
  }
}

function stopMeditation(reset = false) {
  clearInterval(meditationInterval);
  meditationInterval = null;

  if (reset) {
    meditationRemaining =
      Number($("meditationDuration").value || 2) * 60;

    updateMeditationDisplay();
  }
}

listen("meditationStart", "click", () => {
  stopMeditation();

  const minutes = Number($("meditationDuration").value);

  if (![2, 5, 7, 10].includes(minutes)) {
    $("meditationMessage").textContent = "Please choose a valid session.";
    return;
  }

  meditationRemaining = minutes * 60;
  updateMeditationDisplay();

  $("meditationMessage").textContent =
    "Close your eyes. Relax. Be present. 🌿";

  meditationInterval = setInterval(() => {
    meditationRemaining--;
    updateMeditationDisplay();

    if (meditationRemaining <= 0) {
      stopMeditation();

      $("meditationMessage").textContent =
        "Your meditation session is complete. Well done! 🤍";

      playCompletionChime();
    }
  }, 1000);
});

listen("meditationStop", "click", () => {
  stopMeditation();
  $("meditationMessage").textContent =
    "Meditation paused. Return whenever you are ready.";
});

listen("meditationDuration", "change", () => {
  stopMeditation(true);
  $("meditationMessage").textContent =
    "Find a comfortable position.";
});

function playCompletionChime() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  const context = new AudioContextClass();

  context.resume().then(() => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 528;

    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + 1.5
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 1.5);

    oscillator.onended = () => context.close();
  }).catch(() => context.close());
}


/* =====================================
   5. JOURNAL AND MOOD TRACKING
   ===================================== */

const STORAGE_KEY = "zenzone_journal_v2";

const allowedMoods = [
  "😊 Happy",
  "😌 Peaceful",
  "😐 Okay",
  "😟 Stressed",
  "😢 Sad"
];

function getJournalEntries() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const entries = saved ? JSON.parse(saved) : [];

    return Array.isArray(entries) ? entries : [];
  } catch (error) {
    console.error("Unable to read journal:", error);
    return [];
  }
}

function saveJournalEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch (error) {
    console.error("Unable to save journal:", error);
    $("journalStatus").textContent =
      "Unable to save. Check your browser storage.";
    return false;
  }
}

function renderJournal() {
  const container = $("journalEntries");
  if (!container) return;

  container.replaceChildren();

  const entries = getJournalEntries();

  if (entries.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Your growth diary begins here. ✿";
    container.appendChild(empty);
    return;
  }

  entries.slice().reverse().forEach(entry => {
    const card = document.createElement("article");
    card.className = "entry";

    const date = document.createElement("strong");
    date.textContent = new Date(entry.createdAt).toLocaleString();

    const mood = document.createElement("p");
    mood.textContent =
      "Mood: " + entry.mood + " | Stress: " + entry.stress + "/5";

    const reflection = document.createElement("p");

    // textContent prevents user-entered HTML from executing.
    reflection.textContent = entry.reflection;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-entry";
    deleteButton.textContent = "Delete entry";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {
      if (!window.confirm("Are you sure you want to delete this entry?")) {
        return;
      }

      const updated = getJournalEntries().filter(
        item => item.id !== entry.id
      );

      if (saveJournalEntries(updated)) {
        renderJournal();
        renderMoodChart();
        $("journalStatus").textContent = "Entry deleted successfully.";
      }
    });

    card.append(date, mood, reflection, deleteButton);
    container.appendChild(card);
  });
}

listen("stress", "input", event => {
  $("stressValue").textContent = event.target.value;
});

listen("reflection", "input", event => {
  $("charCount").textContent = event.target.value.length;
});

listen("saveJournal", "click", () => {
  const mood = $("mood").value;
  const stress = Number($("stress").value);
  const reflection = $("reflection").value.trim();

  if (!allowedMoods.includes(mood)) {
    $("journalStatus").textContent = "Please select a valid mood.";
    return;
  }

  if (!Number.isInteger(stress) || stress < 1 || stress > 5) {
    $("journalStatus").textContent = "Stress must be between 1 and 5.";
    return;
  }

  if (!reflection) {
    $("journalStatus").textContent =
      "Please write something before saving.";
    return;
  }

  if (reflection.length > 1000) {
    $("journalStatus").textContent =
      "Your reflection must be under 1000 characters.";
    return;
  }

  const entries = getJournalEntries();

  const newEntry = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    mood,
    stress,
    reflection,
    createdAt: new Date().toISOString()
  };

  entries.push(newEntry);

  if (!saveJournalEntries(entries)) return;

  $("reflection").value = "";
  $("charCount").textContent = "0";

  $("journalStatus").textContent =
    "Your thoughts have been saved. Keep growing! 🌿";

  renderJournal();
  renderMoodChart();
});


/* =====================================
   6. CHART.JS WEEKLY MOOD TRENDS
   ===================================== */

let moodChart = null;

function renderMoodChart() {
  const canvas = $("moodChart");
  if (!canvas) return;

  if (typeof Chart === "undefined") {
    if ($("chartStatus")) {
      $("chartStatus").textContent =
        "Chart.js could not load. Please check your internet connection.";
    }
    return;
  }

  const entries = getJournalEntries();
  const labels = [];
  const averages = [];

  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);

    const dayEntries = entries.filter(entry => {
      const entryDate = new Date(entry.createdAt);

      return entryDate.getFullYear() === date.getFullYear() &&
        entryDate.getMonth() === date.getMonth() &&
        entryDate.getDate() === date.getDate();
    });

    labels.push(
      date.toLocaleDateString(undefined, { weekday: "short" })
    );

    if (dayEntries.length) {
      const average = dayEntries.reduce(
        (total, entry) => total + Number(entry.stress), 0
      ) / dayEntries.length;

      averages.push(Number(average.toFixed(2)));
    } else {
      averages.push(null);
    }
  }

  if (moodChart) {
    moodChart.destroy();
  }

  moodChart = new Chart(canvas, {
    type: "line",

    data: {
      labels,

      datasets: [{
        label: "Average stress level",
        data: averages,
        borderColor: "#63836a",
        backgroundColor: "rgba(99,131,106,.16)",
        fill: true,
        tension: 0.35,
        spanGaps: false,
        pointRadius: 5,
        pointBackgroundColor: "#244a35"
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      scales: {
        y: {
          min: 1,
          max: 5,
          ticks: {
            stepSize: 1
          },
          title: {
            display: true,
            text: "Stress level (1–5)"
          }
        },

        x: {
          title: {
            display: true,
            text: "Last seven days"
          }
        }
      },

      plugins: {
        legend: {
          display: true
        }
      }
    }
  });

  if ($("chartStatus")) {
    $("chartStatus").textContent =
      entries.length
        ? "Your weekly stress trend is displayed above."
        : "Save journal entries to begin tracking your mood.";
  }
}


/* =====================================
   7. DAILY AFFIRMATIONS
   ===================================== */

const affirmations = [
  "Just like nature, I am growing at my own pace.",
  "I deserve rest, happiness and inner peace.",
  "Every new morning brings a fresh beginning.",
  "I am stronger than the challenges I face.",
  "I choose calmness over worry.",
  "I am blooming into the person I wish to become.",
  "My journey is beautiful, even when it is slow.",
  "I give myself permission to pause and breathe.",
  "Today, I choose to be kind to myself.",
  "Like the trees, I stand strong through every season."
];

listen("newAffirmation", "click", () => {
  const current = $("affirmationText").textContent;

  const choices = affirmations.filter(
    item => item !== current
  );

  const random = Math.floor(Math.random() * choices.length);

  $("affirmationText").textContent = choices[random];
});


/* =====================================
   8. INITIALIZE ZENZONE
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {
  renderJournal();
  renderMoodChart();

  updateMeditationDisplay();

  console.log("ZenZone application initialized successfully.");
});
