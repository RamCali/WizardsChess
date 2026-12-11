// Background thread that rates your moves and finds hints (so the 3D board never stutters).
importScripts("../vendor/chess.js", "bot.js");

onmessage = (e) => {
  const { id, type, fen, move, ply } = e.data;
  let result = null;
  try {
    if (type === "prep") { BotBrain.prepare(fen); return; }
    result = type === "hint" ? BotBrain.bestMove(fen) : type === "eval" ? BotBrain.evaluatePos(fen) : BotBrain.classify(fen, move, ply);
  } catch (err) { result = null; }
  postMessage({ id, kind: result });
};
