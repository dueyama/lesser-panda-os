// These are finished game effects. Even the full chorus uses one playback source.
const calls = CALL_BANK;
let mixer = null,
  gain = null,
  playing = null,
  requestNo = 0;
const decoded = new Map();
let soundPrefs = { level: 55, muted: true };
try {
  Object.assign(soundPrefs, JSON.parse(localStorage.getItem("panda-sound")));
} catch {}
function actualLevel() {
  return soundPrefs.muted ? 0 : soundPrefs.level / 100;
}
function startMixer() {
  if (!actualLevel()) return;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!mixer) {
      mixer = new Context();
      gain = mixer.createGain();
      gain.gain.value = actualLevel();
      gain.connect(mixer.destination);
    }
    if (mixer.state === "suspended" || mixer.state === "interrupted")
      mixer.resume().catch(() => {});
  } catch {}
}
function cueFor(n) {
  return n === 1 ? 1 : n === 2 ? 2 : n <= 12 ? 8 : n < MAX_PANDAS ? 32 : 256;
}
function loadCall(group) {
  if (!decoded.has(group)) {
    const raw = atob(calls[group]);
    const data = new Uint8Array(raw.length);
    for (let i = 0; i < data.length; i++) data[i] = raw.charCodeAt(i);
    const track = new Promise((resolve, reject) =>
      mixer.decodeAudioData(data.buffer, resolve, reject),
    );
    decoded.set(group, track);
    track.catch(() => decoded.delete(group));
  }
  return decoded.get(group);
}
function stopCall(owner) {
  if (owner && playing?.owner !== owner) return;
  requestNo++;
  if (playing?.node) {
    const { node, volume } = playing;
    volume.gain.setTargetAtTime(0, mixer.currentTime, 0.007);
    try {
      node.stop(mixer.currentTime + 0.035);
    } catch {}
  }
  playing = null;
}
function hiss(n, owner) {
  return playCall(cueFor(n), owner);
}
function friendlyCall(kind, a) {
  if (!a) return;
  playCall(kind, "meadow", [1, 1.07, 0.96, 1.03][a.id % 4]);
  const tag = document.createElement("span");
  tag.className = "petCry softCry";
  tag.setAttribute("aria-hidden", "true");
  tag.textContent = kind === "lift" ? L("キュッ！", "Squeak!") : L("くるる〜", "Purrr…");
  a.b.append(tag);
  setTimeout(() => tag.remove(), kind === "lift" ? 1000 : 1650);
}
async function playCall(group, owner, rate = 1) {
  if (document.hidden || !actualLevel()) return;
  startMixer();
  if (!mixer) {
    notify(L("このブラウザでは音を再生できません。", "Audio is unavailable in this browser."));
    return;
  }
  stopCall();
  let ticket = requestNo;
  playing = { owner };
  try {
    const buffer = await loadCall(group);
    if (ticket !== requestNo || !actualLevel() || document.hidden) return;
    if (mixer.state !== "running")
      await Promise.race([mixer.resume(), new Promise((done) => setTimeout(done, 400))]);
    if (ticket !== requestNo || !actualLevel() || document.hidden) return;
    if (mixer.state !== "running") throw Error("Audio is paused");
    const node = mixer.createBufferSource(),
      volume = mixer.createGain();
    node.buffer = buffer;
    node.playbackRate.value = rate;
    node.connect(volume);
    volume.connect(gain);
    node.onended = () => {
      node.disconnect();
      volume.disconnect();
      if (playing?.node === node) playing = null;
    };
    playing = { owner, node, volume };
    node.start();
  } catch {
    if (requestNo === ticket) {
      playing = null;
      notify(L("設定の「試聴」で鳴き声を選んでね。", "Try “Preview” in sound settings."));
    }
  }
}
function soundUI() {
  const mute = $("#soundToggle");
  const tip = actualLevel()
    ? L("鳴き声を消す", "Mute panda sounds")
    : L("鳴き声を出す", "Unmute panda sounds");
  mute.title = tip;
  mute.setAttribute("aria-label", tip);
  mute.setAttribute("aria-pressed", String(!actualLevel()));
  const guardAudio = $("#guardAudio");
  if (guardAudio) {
    guardAudio.textContent = L("音 ", "Sound ") + (actualLevel() ? "ON" : "OFF");
    guardAudio.setAttribute("aria-pressed", String(!!actualLevel()));
    guardAudio.setAttribute("aria-label", tip);
    guardAudio.title = tip;
  }
  if ($("#hissLevel")) {
    $("#hissLevel").value = Math.round(actualLevel() * 100);
    $("#hissValue").textContent = $("#hissLevel").value + "%";
    $$(".callSamples button").forEach((b) => (b.disabled = !actualLevel()));
  }
}
function updateSound() {
  if (!actualLevel()) stopCall();
  if (gain) gain.gain.setTargetAtTime(actualLevel(), mixer.currentTime, 0.009);
  try {
    localStorage.setItem("panda-sound", JSON.stringify(soundPrefs));
  } catch {}
  soundUI();
}
function soundControls(c) {
  const line = document.createElement("div");
  line.className = "soundSlider";
  line.innerHTML =
    '<label for="hissLevel">' +
    L("鳴き声", "Volume") +
    '</label><input type="range" min="0" max="100" step="1" id="hissLevel"><output id="hissValue" for="hissLevel"></output><div class="callSamples"><span>' +
    L("試聴", "Preview") +
    '</span><button id="testLift" class="btn">' +
    L("抱っこ", "Pick up") +
    '</button><button id="testPet" class="btn">' +
    L("なでる", "Pet") +
    '</button><button id="testCall" class="btn">' +
    L("威嚇", "Hiss") +
    "</button></div>";
  c.querySelector(".language").after(line);
  soundUI();
  $("#hissLevel").oninput = (e) => {
    soundPrefs.level = Number(e.target.value);
    soundPrefs.muted = !soundPrefs.level;
    updateSound();
    startMixer();
  };
  $("#testLift").onclick = () => {
    playCall("lift", "preview");
    notify(L("キュッ！", "Squeak!"));
  };
  $("#testPet").onclick = () => {
    playCall("pet", "preview");
    notify(L("くるる〜", "Purrr…"));
  };
  $("#testCall").onclick = () => {
    hiss(1, "preview");
    notify(L("SHA!　シャーッ！", "SHA!  Hiss!"));
  };
}
function soundInit() {
  $("#soundToggle").onclick = toggleSound;
  soundUI();
  function toggleSound() {
    soundPrefs.muted = !!actualLevel();
    if (!soundPrefs.level) soundPrefs.level = 55;
    updateSound();
    startMixer();
  }
  // Unlock in the originating user gesture, including when scan or editor actions fire later.
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.target.closest(
          "#drill,#lookout,#scare,#aim,#target,#testCall,[data-do=boo],#editor,#chatForm",
        )
      )
        startMixer();
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.target.closest?.("#editor,#chatForm")) startMixer();
    },
    true,
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCall();
  });
}
function petCries() {
  for (const [i, a] of pets.entries()) {
    const tag = document.createElement("span");
    tag.className = "petCry";
    tag.setAttribute("aria-hidden", "true");
    tag.textContent = i % 2 ? "SHA!" : L("シャーッ！", "HISS!");
    tag.style.setProperty("--wait", i % 2 ? ".46s" : "0s");
    tag.style.setProperty("--lean", i % 2 ? "9deg" : "-9deg");
    a.b.append(tag);
    setTimeout(() => tag.remove(), 1950);
  }
}
function chorusLabels(host, n) {
  const layer = document.createElement("div");
  layer.className = "shoutLayer";
  layer.setAttribute("aria-hidden", "true");
  const many = n > 12;
  const places = [
    [20, 37, -12, 0],
    [78, 50, 9, 0.43],
    [40, 67, -5, 0.27],
    [64, 30, 8, 0.61],
    [12, 76, -13, 0.72],
    [84, 79, 14, 0.97],
    [35, 33, 8, 0.83],
    [58, 59, -6, 1.04],
  ];
  for (let i = 0; i < Math.min(places.length, n); i++) {
    const [x, y, tilt, at] = places[i],
      el = document.createElement("span");
    el.className = "miniSha";
    el.style.cssText = "left:" + x + "%;top:" + y + "%;--lean:" + tilt + "deg;--wait:" + at + "s";
    el.textContent = i % 2 ? "SHA!" : L("シャッ！", "HISS!");
    layer.append(el);
  }
  if (many) {
    const title = document.createElement("div");
    title.className = "bigSha";
    title.innerHTML =
      "<b>" +
      (n === MAX_PANDAS ? "SHA-256" : "SHA!") +
      "</b><span>" +
      L("シャーーーッ！", "SHAAAA!") +
      "</span>";
    layer.append(title);
  }
  host.querySelector(".patrolView").append(layer);
}
