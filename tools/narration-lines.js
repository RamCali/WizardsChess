// Prints every narrated line of the Openings lessons as "key<TAB>text", one per line.
// Run with: osascript -l JavaScript tools/narration-lines.js  (from the project folder)
ObjC.import("Foundation");
function read(path) {
  return $.NSString.stringWithContentsOfFileEncodingError($(path), $.NSUTF8StringEncoding, null).js;
}
const OPENINGS = new Function(read("game/openings-data.js") + "; return OPENINGS;")();
const out = [];
for (const o of OPENINGS) {
  out.push(`${o.id}-intro\t${o.intro}`);
  o.line.forEach(([, why], p) => out.push(`${o.id}-m${p}\t${why}`));
  (o.replies || []).forEach((r, k) => r.line.forEach(([, why], j) => out.push(`${o.id}-b${k}-${j}\t${why}`)));
  out.push(`${o.id}-outro\t${o.outro}`);
}
out.join("\n");
