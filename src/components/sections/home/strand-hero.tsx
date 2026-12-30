"use client";

import * as React from "react";
import { BarChart3, LayoutGrid, MessageSquare, Settings, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NodeGlyph } from "@/components/ui/node-glyph";
import { Logo } from "@/components/ui/logo";
import { home } from "@/content/home";
import {
  STORY_END,
  clamp,
  createStrands,
  easeOut,
  lerp,
  seg,
  storyToTau,
  track,
  type StrandRenderer,
} from "@/lib/strands/engine";
import { scrambler, type Scrambler } from "@/lib/strands/scramble";
import styles from "./strand-hero.module.css";

// Must match the `.strand-only` media query in globals.css.
const CAPABLE_QUERY =
  "(min-width: 821px) and (min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference)";

const COLORS = { background: "#050D1A", hi: "#FFE3D6", mid: "#FC734D", deep: "#A8432A" };

const split = (s: string) => s.split("|");
const copy = home.strandHero;
const dashboard = copy.dashboard;
const menuIcons = [LayoutGrid, MessageSquare, Users, Wallet, Settings];
const barHeights = ["38%", "52%", "47%", "68%", "81%", "92%"];

/* DOM timeline, keyed to reel time like the WebGL scene */
const heroUp = track([[3.2, 0], [3.9, 1]]);
const aboutUp = track([[7.0, 0], [7.9, 1]]);
const solutionUp = track([[15.75, 0], [16.4, 1]]);
const dashIn = track([[19.3, 0], [20.2, 1]]);
const dashRise = track([[19.3, 0], [20.2, 0.45], [21.4, 0.85], [22.6, 1]]);

function Lines({ text }: { text: string }) {
  return (
    <>
      {split(text).map((line, i) => (
        <span key={i} className={styles.ln} data-line={line}>
          {line}
        </span>
      ))}
    </>
  );
}

function Eyebrow({ children }: { children: string }) {
  return (
    <div className={styles.eyebrow} data-scr={children}>
      <NodeGlyph tone="dark" />
      <span className={styles.ln} data-line={children}>
        {children}
      </span>
    </div>
  );
}

export function StrandHero({ nav }: { nav: React.ReactNode }) {
  const rootRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const root = rootRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const wrapper = root.closest<HTMLElement>("[data-strands]");
    const q = <T extends HTMLElement>(sel: string) => stage.querySelector<T>(sel)!;

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const turnOff = () => wrapper?.setAttribute("data-strands", "off");
    if (!window.matchMedia(CAPABLE_QUERY).matches || conn?.saveData) {
      turnOff();
      return;
    }
    const gl: StrandRenderer | null = createStrands(canvas, COLORS);
    if (!gl) {
      turnOff();
      return;
    }
    wrapper?.setAttribute("data-strands", "on");

    const hero = q('[data-blk="hero"]');
    const about = q('[data-blk="about"]');
    const solution = q('[data-blk="solution"]');
    const dashWrap = q('[data-blk="dash"]');
    const dash = dashWrap.firstElementChild as HTMLElement;
    const heroP = q('[data-part="hero-p"]');
    const pri = q('[data-part="pri"]');
    const sec = q('[data-part="sec"]');
    const aboutP = q('[data-part="about-p"]');

    const makeScr = (blk: HTMLElement, sel: string, delays: number[], highlight = false): Scrambler => {
      const el = blk.querySelector<HTMLElement>(sel)!;
      const spans = [...el.querySelectorAll<HTMLElement>("[data-line]")];
      return scrambler(
        el,
        spans,
        spans.map((s) => s.dataset.line!),
        delays,
        highlight
          ? { word: copy.highlight, className: styles.hl, dimClassName: styles.dim }
          : { word: "\u0000", className: "", dimClassName: styles.dim },
      );
    };
    const heroE = makeScr(hero, `.${styles.eyebrow}`, [0]);
    const heroH = makeScr(hero, `.${styles.h}`, [0, 0.27], true);
    const aboutE = makeScr(about, `.${styles.eyebrow}`, [0]);
    const aboutH = makeScr(about, `.${styles.h}`, [0, 0.27]);
    const solE = makeScr(solution, `.${styles.eyebrow}`, [0]);
    const solH = makeScr(solution, `.${styles.h}`, [0, 0.27]);
    const all = [heroE, heroH, aboutE, aboutH, solE, solH];
    all.forEach((s) => s.reset());
    [heroP, pri, sec].forEach((e) => (e.style.opacity = "0"));

    // Scroll length: K px of scroll per story unit.
    let K = 1;
    const size = () => {
      K = window.innerHeight * 0.22;
      root.style.height = `${STORY_END * K + stage.offsetHeight}px`;
      gl.resize(stage.clientWidth, stage.clientHeight);
    };
    size();
    window.addEventListener("resize", size);

    let aboutOn = false, solOn = false, aboutT0 = 1e12;
    let heroStarted = false;
    let t0: number | null = null;
    let last: number | null = null;
    let sSm = 0;
    let raf = 0;

    const intro = (now: number) => {
      const t = (now - t0!) / 1000;
      if (t >= 0.13 && !heroStarted) {
        heroStarted = true;
        heroE.play(now);
        heroH.play(now);
      }
      const pg = easeOut(clamp((t - 0.83) / 0.3));
      pri.style.opacity = pg > 0 ? "1" : "0";
      pri.style.clipPath = `inset(0 ${(1 - pg) * 100}% 0 0 round 999px)`;
      heroP.style.opacity = String(clamp((t - 0.97) / 0.33));
      sec.style.opacity = String(clamp((t - 1.17) / 0.13));
      return t;
    };

    const domState = (tau: number, now: number) => {
      const vh = stage.clientHeight;
      hero.style.transform = `translate3d(0,${-heroUp(tau) * vh * 0.75}px,0)`;
      hero.style.opacity = String(1 - seg(tau, 3.6, 3.95));
      // Keep buttons out of the tab order once the hero has scrolled away.
      hero.toggleAttribute("inert", tau > 3.9);

      if (tau >= 4.8 && !aboutOn) {
        aboutOn = true;
        aboutE.play(now);
        aboutH.play(now);
        aboutT0 = now + 250;
      }
      if (tau < 4.7 && aboutOn) {
        aboutOn = false;
        aboutE.reset();
        aboutH.reset();
      }
      about.style.transform = `translate3d(0,${-aboutUp(tau) * vh * 0.75}px,0)`;
      about.style.opacity = aboutOn ? String(1 - seg(tau, 7.6, 7.95)) : "0";
      aboutP.style.opacity = aboutOn ? String(clamp((now - aboutT0) / 350)) : "0";

      if (tau >= 14.0 && !solOn) {
        solOn = true;
        solE.play(now);
        solH.play(now);
      }
      if (tau < 13.9 && solOn) {
        solOn = false;
        solE.reset();
        solH.reset();
      }
      solution.style.transform = `translate3d(0,${-solutionUp(tau) * vh * 0.6}px,0)`;
      solution.style.opacity = solOn ? String(1 - seg(tau, 16.2, 16.45)) : "0";

      dashWrap.style.opacity = String(dashIn(tau));
      const up = dashRise(tau);
      dash.style.transform = `translate3d(0,${lerp(vh * 0.62, 0, up)}px,0) rotateX(${lerp(48, 0, up)}deg)`;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (t0 === null) t0 = now;
      const dt = last === null ? 16.7 : Math.min(64, now - last);
      last = now;

      // Hidden by CSS (viewport became narrow) or scrolled fully past: do no work.
      const rect = root.getBoundingClientRect();
      if (root.offsetParent === null || rect.bottom < 0) return;

      const target = clamp((window.scrollY - (rect.top + window.scrollY)) / K, 0, STORY_END);
      sSm = target + (sSm - target) * Math.exp(-dt / 150);
      if (Math.abs(target - sSm) < 0.0004) sSm = target;

      const introT = intro(now);
      const tau = storyToTau(sSm);
      all.forEach((s) => s.tick(now));
      domState(tau, now);
      gl.render(tau, introT, sSm, now / 1000);
    };

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      raf = requestAnimationFrame(frame);
    };
    document.fonts.ready.then(start);
    const fallbackStart = window.setTimeout(start, 1500);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fallbackStart);
      window.removeEventListener("resize", size);
      gl.dispose();
    };
  }, []);

  return (
    <section ref={rootRef} className={styles.root} aria-label="Introduction">
      <div ref={stageRef} className={styles.stage}>
        <canvas ref={canvasRef} className={styles.gl} aria-hidden="true" />
        <div className={styles.nav}>{nav}</div>

        <div className={`${styles.blk} ${styles.hero}`} data-blk="hero">
          <Eyebrow>{home.hero.eyebrow}</Eyebrow>
          {/* The static fallback owns the page's <h1>; this is its desktop twin. */}
          <div className={styles.h} role="heading" aria-level={1} aria-label={copy.title.replace("|", " ")}>
            <Lines text={copy.title} />
          </div>
          <p className={styles.p} data-part="hero-p">
            {home.hero.intro}
          </p>
          <div className={styles.btns}>
            <span className={styles.btn} data-part="pri">
              <Button variant="white" dot href="/contact">
                {home.hero.ctaPrimary}
              </Button>
            </span>
            <span className={styles.btn} data-part="sec">
              <Button variant="glass" href="#products">
                {home.hero.ctaSecondary}
              </Button>
            </span>
          </div>
        </div>

        <div className={`${styles.blk} ${styles.about}`} data-blk="about" aria-hidden="true">
          <Eyebrow>{copy.about.eyebrow}</Eyebrow>
          <div className={styles.h}>
            <Lines text={copy.about.title} />
          </div>
          <p className={styles.p} data-part="about-p">
            {split(copy.about.intro).map((l, i) => (
              <React.Fragment key={i}>
                {i > 0 && <br />}
                {l}
              </React.Fragment>
            ))}
          </p>
        </div>

        <div className={`${styles.blk} ${styles.solution}`} data-blk="solution" aria-hidden="true">
          <Eyebrow>{copy.solution.eyebrow}</Eyebrow>
          <div className={styles.h}>
            <Lines text={copy.solution.title} />
          </div>
        </div>

        <div className={styles.dashWrap} data-blk="dash" aria-hidden="true">
          <div className={styles.dash}>
            <aside className={styles.side}>
              <div className={styles.sideLogo}>
                <Logo size={20} href={null} />
              </div>
              {dashboard.menu.map((label, i) => {
                const Icon = menuIcons[i];
                return (
                  <div key={label} className={`${styles.mi} ${i === 0 ? styles.miOn : ""}`}>
                    <Icon strokeWidth={1.6} />
                    {label}
                  </div>
                );
              })}
            </aside>
            <div className={styles.main}>
              <div className={styles.kpis}>
                {dashboard.kpis.map((k) => (
                  <div key={k.label} className={styles.kpi}>
                    <small>{k.label}</small>
                    <strong>
                      {k.value}
                      {"unit" in k && <em>{k.unit}</em>}
                    </strong>
                  </div>
                ))}
                <span className={styles.chip}>
                  <span className={styles.liveDot} />
                  {dashboard.label}
                </span>
              </div>
              <div className={styles.pay}>
                <span className={styles.payIc}>
                  <Wallet strokeWidth={1.8} />
                </span>
                <span>
                  {dashboard.payment.title}
                  <small>{dashboard.payment.sub}</small>
                </span>
                <span className={styles.payAmt}>{dashboard.payment.amount}</span>
              </div>
              <div className={styles.row}>
                <div className={styles.card}>
                  <h5>
                    <BarChart3 className="mr-2 inline-block h-[1em] w-[1em]" strokeWidth={1.6} />
                    {dashboard.chart.title}
                  </h5>
                  <h6>{dashboard.chart.sub}</h6>
                  <div className={styles.chart}>
                    <div className={styles.bars}>
                      {barHeights.map((h, i) => (
                        <i key={i} style={{ "--h": h } as React.CSSProperties} />
                      ))}
                    </div>
                    <div className={styles.xl}>
                      {dashboard.chart.days.map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className={styles.card}>
                  <h5>{dashboard.activity.title}</h5>
                  <div className={styles.news}>
                    {dashboard.activity.items.map((a) => (
                      <div key={a.title}>
                        <b />
                        <p>
                          {a.title}
                          <small>{a.body}</small>
                        </p>
                        <span>{a.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className={styles.card}>
                <h5>{dashboard.tools.title}</h5>
                <div className={styles.tools}>
                  {dashboard.tools.items.map((t) => (
                    <div key={t}>
                      {t}
                      <span className={styles.liveDot} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div data-hero-end aria-hidden="true" className={styles.end} />
    </section>
  );
}
