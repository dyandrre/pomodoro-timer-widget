const playButton = document.querySelector(".play-button");
const pauseButton = document.querySelector(".pause-button");
const skipButton = document.querySelector(".skip-button");
const restartButton = document.querySelector(".restart-button");
const settingsButton = document.querySelector(".settings-button");
const timerLabel = document.querySelector(".timer");
const controlsButtons = document.querySelector(".controls");
const settingsForm = document.forms.settingsForm;
const cancelFormButton = document.querySelector("#cancel-button");
const sound = document.querySelector("#sound");
const fields = document.querySelectorAll("input");

sound.volume = 1;

const timeToCount = JSON.parse(localStorage.getItem("timeToCount")) ?? {
  workTime: 25 * 1000 * 60,
  restTime: 5 * 1000 * 60,
  longRestTime: 15 * 1000 * 60,
  repetition: 4,
};

function updateTimerCycle({ workTime, restTime, longRestTime, repetition }) {
  const timerCycle = [];
  for (let i = 0; i < repetition; i++) {
    timerCycle.push(workTime);
    timerCycle.push(i + 1 === repetition ? longRestTime : restTime);
  }

  return timerCycle;
}

let timerCycle = updateTimerCycle(timeToCount);
let currentTimerType = 0;
let pausedRemainingMs = null;
let intervalId = null;
let isRunning = false;

timerLabel.textContent = formatTimer(timerCycle[currentTimerType]);

function formatTimer(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function setButtonsState(running) {
  playButton.classList.toggle("show", !running);
  pauseButton.classList.toggle("show", running);
}

function stopInterval() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function startTimer() {
  stopInterval();
  isRunning = true;
  setButtonsState(true);

  const durationMs = pausedRemainingMs ?? timerCycle[currentTimerType];
  const endTime = performance.now() + durationMs;
  let lastRendered = "";

  intervalId = setInterval(() => {
    const remainingMs = Math.max(0, endTime - performance.now());
    const formatted = formatTimer(remainingMs);

    if (formatted !== lastRendered) {
      timerLabel.textContent = formatted;
      lastRendered = formatted;
    }

    if (remainingMs === 0) {
      stopInterval();
      isRunning = false;
      pausedRemainingMs = null;

      sound.play();

      currentTimerType = (currentTimerType + 1) % timerCycle.length;
      timerLabel.textContent = formatTimer(timerCycle[currentTimerType]);
      setButtonsState(false);
    } else if (isRunning) {
      pausedRemainingMs = remainingMs;
    }
  }, 100);
}

function pauseTimer() {
  if (!isRunning) return;
  stopInterval();
  isRunning = false;
  setButtonsState(false);
}

playButton.addEventListener("click", () => {
  startTimer();
});

pauseButton.addEventListener("click", () => {
  pauseTimer();
});

skipButton.addEventListener("click", () => {
  stopInterval();
  isRunning = false;
  pausedRemainingMs = null;

  currentTimerType = (currentTimerType + 1) % timerCycle.length;
  timerLabel.textContent = formatTimer(timerCycle[currentTimerType]);
  setButtonsState(false);
});

restartButton.addEventListener("click", () => {
  stopInterval();
  isRunning = false;
  pausedRemainingMs = null;

  timerLabel.textContent = formatTimer(timerCycle[currentTimerType]);
  setButtonsState(false);
});

settingsButton.addEventListener("click", () => {
  controlsButtons.classList.toggle("hide");
  timerLabel.classList.toggle("hide");
  settingsForm.classList.toggle("hide");
  settingsButton.classList.toggle("hide");
  fields.forEach((field) => {
    Object.entries(timeToCount).forEach((elem) => {
      if (elem[0] === field.id) {
        if (elem[0] === "repetition") {
          field.value = elem[1];
          return;
        }
        field.value = elem[1] / 60 / 1000;
      }
    });
  });
});

settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(settingsForm);
  const dataTime = Object.fromEntries(data.entries());

  timeToCount.workTime = dataTime.workTime * 60 * 1000;
  timeToCount.restTime = dataTime.restTime * 60 * 1000;
  timeToCount.longRestTime = dataTime.longRestTime * 60 * 1000;
  timeToCount.repetition = Number(dataTime.repetition);

  localStorage.setItem("timeToCount", JSON.stringify(timeToCount));

  timerCycle = updateTimerCycle(timeToCount);
  timerLabel.textContent = formatTimer(timerCycle[currentTimerType]);

  controlsButtons.classList.toggle("hide");
  timerLabel.classList.toggle("hide");
  settingsForm.classList.toggle("hide");
  settingsButton.classList.toggle("hide");

  if (isRunning) {
    stopInterval();
    isRunning = false;
    pausedRemainingMs = null;

    timerLabel.textContent = formatTimer(timerCycle[currentTimerType]);
    setButtonsState(false);
  }
});

cancelFormButton.addEventListener("click", () => {
  controlsButtons.classList.toggle("hide");
  timerLabel.classList.toggle("hide");
  settingsForm.classList.toggle("hide");
  settingsButton.classList.toggle("hide");
});
