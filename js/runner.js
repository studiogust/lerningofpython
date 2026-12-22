// 画面側から Python 係（Worker）を呼び出すための窓口
const listeners = new Set();
let worker = null;
let state = "idle"; // idle | loading | ready | error
let readyPromise = null;
let current = null; // { id, onOut, resolve }
let gameL = null; // ゲーム中のイベントの受け取り先 { onOut, onFrame, onError }
let nextId = 1;

function setState(s) {
  state = s;
  listeners.forEach((fn) => fn(s));
}

export function onStatus(fn) {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

export function getStatus() {
  return state;
}

function spawn() {
  setState("loading");
  worker = new Worker(new URL("./py-worker.js", import.meta.url), { type: "module" });
  readyPromise = new Promise((resolve, reject) => {
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "ready") {
        setState("ready");
        resolve();
      } else if (m.type === "fatal") {
        setState("error");
        reject(new Error(m.message));
      } else if (m.type === "out") {
        if (current) current.onOut(m.text);
        else if (gameL) gameL.onOut(m.text);
      } else if (m.type === "frame") {
        if (gameL) gameL.onFrame(m.frame);
      } else if (m.type === "gameerror") {
        if (gameL) { const g = gameL; gameL = null; g.onError(m.error); }
      } else if (m.type === "done") {
        if (current && current.id === m.id) {
          const c = current;
          current = null;
          if (m.status === "game") gameL = c.game;
          c.resolve(m);
        }
      }
    };
    worker.onerror = (e) => {
      setState("error");
      reject(new Error(e.message || "Worker error"));
    };
  });
  readyPromise.catch(() => {});
}

export function warmUp() {
  if (!worker) spawn();
  return readyPromise;
}

// code を実行。answers は input() に順番に渡す答え。
// game: { onOut, onFrame, onError } を渡すと、ゲーム画面が始まった後のイベントを受け取れる
export async function run(code, { answers = [], seed = 1, onOut = () => {}, check = false, game = null, lang = "python" } = {}) {
  if (current) stop();
  gameL = null;
  if (!worker) spawn();
  await readyPromise;
  return new Promise((resolve) => {
    const id = nextId++;
    current = { id, onOut, resolve, game: game || { onOut() {}, onFrame() {}, onError() {} } };
    worker.postMessage({ type: "run", id, code, answers, seed, check, lang });
  });
}

// ゲーム中のキー・タップを送る
export function gameSend(msg) {
  if (worker && gameL) worker.postMessage(msg);
}

// ゲームを止める（Pythonは作り直さない）
export function gameHalt() {
  gameL = null;
  if (worker) worker.postMessage({ type: "halt" });
}

// 実行中のプログラムを止める（Worker ごと作り直す）
export function stop() {
  gameL = null;
  if (current) {
    const c = current;
    current = null;
    c.resolve({ status: "stopped" });
  }
  if (worker) worker.terminate();
  worker = null;
  spawn();
}

export function isRunning() {
  return !!current;
}
