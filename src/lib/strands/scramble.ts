// Text scramble: glyphs resolve left to right (~28 ms per glyph), the
// unresolved tail cycles through random letters at reduced opacity.

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export interface Scrambler {
  reset(): void;
  play(now: number): void;
  done(): void;
  tick(now: number): void;
}

/**
 * @param el        element whose opacity is toggled
 * @param spans     one span per line, in order
 * @param lines     the final text of each line
 * @param delays    seconds before each line starts resolving
 * @param highlight optional word wrapped in `hlClass` once resolved
 */
export function scrambler(
  el: HTMLElement,
  spans: HTMLElement[],
  lines: string[],
  delays: number[],
  highlight?: { word: string; className: string; dimClassName: string },
): Scrambler {
  let start: number | null = null;
  const ranges = lines.map((txt) => {
    if (!highlight) return null;
    const i = txt.indexOf(highlight.word);
    return i < 0 ? null : [i, i + highlight.word.length];
  });
  const dim = highlight?.dimClassName ?? "";

  function resolvedHtml(i: number, upto: number) {
    const txt = lines[i].slice(0, upto);
    const r = ranges[i];
    if (!r || upto <= r[0] || !highlight) return esc(txt);
    return (
      esc(txt.slice(0, r[0])) +
      `<span class="${highlight.className}">${esc(txt.slice(r[0], Math.min(upto, r[1])))}</span>` +
      esc(txt.slice(r[1]))
    );
  }

  return {
    reset() {
      start = null;
      spans.forEach((s) => {
        s.textContent = "";
        s.dataset.done = "";
      });
      el.style.opacity = "0";
    },
    play(now) {
      start = now;
      el.style.opacity = "1";
    },
    done() {
      start = -1e9;
      el.style.opacity = "1";
      spans.forEach((s, i) => (s.innerHTML = resolvedHtml(i, lines[i].length)));
    },
    tick(now) {
      if (start === null) return;
      const t = (now - start) / 1000;
      spans.forEach((sp, i) => {
        const txt = lines[i];
        const lt = t - (delays[i] || 0);
        const dur = 0.028 * txt.length;
        if (lt < 0) {
          if (sp.textContent) sp.textContent = "";
          return;
        }
        const resolved = Math.floor(Math.min(1, lt / dur) * txt.length * 1.0001);
        if (resolved >= txt.length) {
          if (sp.dataset.done !== "1") {
            sp.innerHTML = resolvedHtml(i, txt.length);
            sp.dataset.done = "1";
          }
          return;
        }
        sp.dataset.done = "";
        const seed = Math.floor(t * 30);
        let tail = "";
        for (let k = resolved; k < txt.length; k++) {
          tail += txt[k] === " " ? " " : GLYPHS[(k * 7 + seed * 13 + i * 3) % GLYPHS.length];
        }
        sp.innerHTML = resolvedHtml(i, resolved) + `<span class="${dim}">${tail}</span>`;
      });
    },
  };
}
