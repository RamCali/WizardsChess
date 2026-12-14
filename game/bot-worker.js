// Picks the bot's move off the main thread, so the board keeps animating while it thinks.
importScripts("../vendor/chess.js", "engine.js", "bot.js");
onmessage = (e) => {
  const { id, botId, moves, fen } = e.data;
  let result = null;
  try {
    const chess = new Chess(fen || undefined);
    moves.forEach((san) => chess.move(san));
    const m = BotBrain.pickMove(chess, BOTS.find((b) => b.id === botId));
    if (m) result = { from: m.from, to: m.to, promotion: m.promotion };
  } catch (err) { result = null; }
  postMessage({ id, move: result });
};
