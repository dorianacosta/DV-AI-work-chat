"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "../lib/theme-provider";

function seed(theme: string) {
  const seeds: Record<string, number> = {
    christmas: 1,
    halloween: 2,
    thanksgiving: 3,
    "new-years": 18,
    valentines: 19,
    "st-patricks": 20,
    easter: 21,
    summer: 22,
    "july-4th": 23,
    cats: 5,
    dogs: 6,
    rain: 7,
    butterflies: 8,
    money: 9,
    cyberpunk: 10,
    vaporwave: 11,
    matrix: 12,
    ocean: 13,
    sunset: 14,
    forest: 15,
    neon: 16,
    retro: 17,
    stripclub: 24,
  };
  return seeds[theme] || 4;
}

function pseudo(i: number, s: number, k: number) {
  const x = Math.sin(i * 12.9898 + s * 78.233 + k * 0.123) * 43758.5453;
  return x - Math.floor(x); // 0..1
}

type Item = {
  key: string;
  kind:
    | "snow"
    | "candy"
    | "pumpkin"
    | "bat"
    | "turkey"
    | "leaf"
    | "cat"
    | "dog"
    | "twinkle"
    | "shooting"
    | "cloud"
    | "win95-window"
    | "star"
    | "raindrop"
    | "lightning"
    | "butterfly"
    | "money"
    | "matrix-column"
    | "cyber-particle"
    | "vapor-star"
    | "ocean-bubble"
    | "ocean-fish"
    | "ocean-dolphin"
    | "sunset-star"
    | "neon-glow"
    | "retro-pixel"
  | "club-spotlight"
  | "club-neon"
  | "club-strobe"
  | "club-stage"
  | "club-dancer"
    | "firework"
    | "heart"
    | "clover"
    | "easter-egg"
    | "easter-bunny"
    | "beach-ball"
    | "american-flag"
    | "july-sparkle";
  style: React.CSSProperties;
  innerStyle?: React.CSSProperties;
  content: string | null;
  innerContent?: string;
};

export default function ThemeDecorations() {
  const { theme } = useTheme();
  const s = seed(theme);
  const [colorTheme, setColorTheme] = useState<string>(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.getAttribute("data-color-theme") || localStorage.getItem("color_theme") || "default";
    }
    return "default";
  });

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") setColorTheme(detail);
      else {
        const v = document.documentElement.getAttribute("data-color-theme");
        if (v) setColorTheme(v);
      }
    };
    window.addEventListener("color-theme-changed", handler as EventListener);
    return () => window.removeEventListener("color-theme-changed", handler as EventListener);
  }, []);

  const items = useMemo<Item[]>(() => {
    const nodes: Item[] = [];

    if (theme === "christmas") {
      const count = 480; // 4x snow (doubled again)
      for (let i = 0; i < count; i++) {
        const left = pseudo(i, s, 1) * 100;
        const size = 12 + pseudo(i, s, 2) * 12;
        const duration = 8 + pseudo(i, s, 3) * 10;
        const delay = pseudo(i, s, 4) * 16;
        const drift = 3 + pseudo(i, s, 5) * 4;
        nodes.push({
          key: `flake-${i}`,
          kind: "snow",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: {
            animationDuration: `${drift}s`,
            animationDelay: `${delay / 2}s`,
          },
          content: null,
          innerContent: "❄",
        });
      }
      const candies = 112; // 4x Santa (doubled again)
      for (let i = 0; i < candies; i++) {
        const left = pseudo(i, s, 21) * 100;
        const size = 16 + pseudo(i, s, 22) * 14;
        const duration = 10 + pseudo(i, s, 23) * 12;
        const delay = pseudo(i, s, 24) * 20;
        const sway = 2 + pseudo(i, s, 25) * 3;
        const glyph = "🎅";
        nodes.push({
          key: `candy-${i}`,
          kind: "candy",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${sway}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "stripclub") {
      // Backstage/stage base layer
      nodes.push({
        key: `club-stage-bg`,
        kind: "club-stage",
        style: {},
        content: null,
      });

      // Money rain (reuse from money theme, slightly fewer)
      const bills = 45;
      for (let i = 0; i < bills; i++) {
        const left = pseudo(i, s, 281) * 100;
        const size = 18 + pseudo(i, s, 282) * 18;
        const duration = 8 + pseudo(i, s, 283) * 10;
        const delay = pseudo(i, s, 284) * 16;
        const spin = 3 + pseudo(i, s, 285) * 4;
        const moneyEmojis = ["💵", "💰", "💸"];
        const glyph = moneyEmojis[Math.floor(pseudo(i, s, 286) * moneyEmojis.length)];
        nodes.push({
          key: `club-money-${i}`,
          kind: "money",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${spin}s` },
          content: null,
          innerContent: glyph,
        });
      }

      // Sweeping spotlights
      const beams = 4;
      for (let i = 0; i < beams; i++) {
        const left = 10 + pseudo(i, s, 291) * 80; // 10..90vw
        const duration = 6 + pseudo(i, s, 292) * 6; // 6..12s
        const delay = pseudo(i, s, 293) * 5;
        nodes.push({
          key: `club-spotlight-${i}`,
          kind: "club-spotlight",
          style: {
            left: `${left}vw`,
            bottom: `0`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }

      // Neon glows (magenta/cyan/green pulses)
      const neons = 8;
      for (let i = 0; i < neons; i++) {
        const left = pseudo(i, s, 301) * 100;
        const top = 5 + pseudo(i, s, 302) * 40; // upper half
        const size = 80 + pseudo(i, s, 303) * 120; // 80..200px
        const duration = 2 + pseudo(i, s, 304) * 3;
        const delay = pseudo(i, s, 305) * 4;
        const colors = ["#ff00ff", "#00ffff", "#39ff14"];
        const color = colors[Math.floor(pseudo(i, s, 306) * colors.length)];
        nodes.push({
          key: `club-neon-${i}`,
          kind: "club-neon",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            background: color,
          },
          content: null,
        });
      }

      // Occasional strobe overlay
      const strobes = 2;
      for (let i = 0; i < strobes; i++) {
        const duration = 3 + pseudo(i, s, 311) * 4;
        const delay = pseudo(i, s, 312) * 6;
        nodes.push({
          key: `club-strobe-${i}`,
          kind: "club-strobe",
          style: {
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }

      // Silhouette dancers
      const dancers = 10;
      for (let i = 0; i < dancers; i++) {
        const left = 5 + pseudo(i, s, 321) * 90; // 5..95vw
        const scale = 0.8 + pseudo(i, s, 322) * 0.6; // 0.8..1.4
        const duration = 3 + pseudo(i, s, 323) * 2.5; // 3..5.5s
        const delay = pseudo(i, s, 324) * 3;
        const flip = pseudo(i, s, 325) > 0.5;
        nodes.push({
          key: `club-dancer-${i}`,
          kind: "club-dancer",
          style: {
            left: `${left}vw`,
            bottom: `12vh`,
            transform: `translateX(-50%) scale(${scale}) ${flip ? 'scaleX(-1)' : ''}`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }
    if (theme === "halloween") {
      const count = 120; // 4x pumpkins (doubled again)
      for (let i = 0; i < count; i++) {
        const left = pseudo(i, s, 6) * 100;
        const size = 18 + pseudo(i, s, 7) * 18;
        const duration = 10 + pseudo(i, s, 8) * 10;
        const delay = pseudo(i, s, 9) * 16;
        nodes.push({
          key: `pumpkin-${i}`,
          kind: "pumpkin",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: "🎃",
        });
      }
      const bats = 88; // 4x bats (doubled again)
      for (let i = 0; i < bats; i++) {
        const left = pseudo(i, s, 31) * 100;
        const size = 16 + pseudo(i, s, 32) * 14;
        const duration = 8 + pseudo(i, s, 33) * 8;
        const delay = pseudo(i, s, 34) * 16;
        const swoop = 2 + pseudo(i, s, 35) * 2.5;
        nodes.push({
          key: `bat-${i}`,
          kind: "bat",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${swoop}s` },
          content: null,
          innerContent: "🦇",
        });
      }
    }

    if (theme === "thanksgiving") {
      const turkeys = 72; // 4x turkeys (doubled again)
      for (let i = 0; i < turkeys; i++) {
        const left = pseudo(i, s, 10) * 100;
        const size = 18 + pseudo(i, s, 11) * 10;
        const duration = 9 + pseudo(i, s, 12) * 9;
        const delay = pseudo(i, s, 13) * 12;
        nodes.push({
          key: `turkey-${i}`,
          kind: "turkey",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: "🦃",
        });
      }
      const leaves = 112; // 4x leaves (doubled again)
      for (let i = 0; i < leaves; i++) {
        const left = pseudo(i, s, 14) * 100;
        const size = 14 + pseudo(i, s, 15) * 10;
        const duration = 8 + pseudo(i, s, 16) * 8;
        const delay = pseudo(i, s, 17) * 14;
        const leaf = pseudo(i, s, 18) > 0.5 ? "🍂" : "🍁";
        nodes.push({
          key: `leaf-${i}`,
          kind: "leaf",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: leaf,
        });
      }
    }

    if (theme === "cats") {
      const cats = 80; // Cute cats
      for (let i = 0; i < cats; i++) {
        const left = pseudo(i, s, 31) * 100;
        const size = 20 + pseudo(i, s, 32) * 16;
        const duration = 8 + pseudo(i, s, 33) * 10;
        const delay = pseudo(i, s, 34) * 18;
        const sway = 2 + pseudo(i, s, 35) * 3;
        const catEmojis = ["🐱", "😺", "😸", "😻", "🐈", "🐈‍⬛"];
        const glyph = catEmojis[Math.floor(pseudo(i, s, 36) * catEmojis.length)];
        nodes.push({
          key: `cat-${i}`,
          kind: "cat",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${sway}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "dogs") {
      const dogs = 80; // Cute dogs
      for (let i = 0; i < dogs; i++) {
        const left = pseudo(i, s, 41) * 100;
        const size = 20 + pseudo(i, s, 42) * 16;
        const duration = 8 + pseudo(i, s, 43) * 10;
        const delay = pseudo(i, s, 44) * 18;
        const sway = 2 + pseudo(i, s, 45) * 3;
        const dogEmojis = ["🐶", "🐕", "🦮", "🐕‍🦺", "🐩", "🐺"];
        const glyph = dogEmojis[Math.floor(pseudo(i, s, 46) * dogEmojis.length)];
        nodes.push({
          key: `dog-${i}`,
          kind: "dog",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${sway}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "rain") {
      const drops = 120; // Rain drops
      for (let i = 0; i < drops; i++) {
        const left = pseudo(i, s, 51) * 100;
        const duration = 0.6 + pseudo(i, s, 52) * 0.8; // 0.6..1.4s
        const delay = pseudo(i, s, 53) * 3;
        const length = 15 + pseudo(i, s, 54) * 25; // 15..40px
        nodes.push({
          key: `rain-${i}`,
          kind: "raindrop",
          style: {
            left: `${left}vw`,
            height: `${length}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
      // Lightning flashes
      const strikes = 3;
      for (let i = 0; i < strikes; i++) {
        const delay = 3 + pseudo(i, s, 61) * 8; // 3..11s
        const duration = 0.3 + pseudo(i, s, 62) * 0.2; // 0.3..0.5s
        nodes.push({
          key: `lightning-${i}`,
          kind: "lightning",
          style: {
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
          },
          content: null,
        });
      }
    }

    if (theme === "butterflies") {
      const butterflies = 45; // Flying butterflies
      for (let i = 0; i < butterflies; i++) {
        const left = pseudo(i, s, 71) * 100;
        const size = 18 + pseudo(i, s, 72) * 16;
        const duration = 10 + pseudo(i, s, 73) * 12;
        const delay = pseudo(i, s, 74) * 20;
        const flutter = 1.5 + pseudo(i, s, 75) * 2;
        const butterflyEmojis = ["🦋", "🦋", "🦋", "🦋"];
        const glyph = butterflyEmojis[Math.floor(pseudo(i, s, 76) * butterflyEmojis.length)];
        nodes.push({
          key: `butterfly-${i}`,
          kind: "butterfly",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${flutter}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "money") {
      const bills = 60; // Money rain
      for (let i = 0; i < bills; i++) {
        const left = pseudo(i, s, 81) * 100;
        const size = 20 + pseudo(i, s, 82) * 16;
        const duration = 8 + pseudo(i, s, 83) * 10;
        const delay = pseudo(i, s, 84) * 16;
        const spin = 3 + pseudo(i, s, 85) * 4;
        const moneyEmojis = ["💵", "💰", "💸", "💴", "💷", "💶"];
        const glyph = moneyEmojis[Math.floor(pseudo(i, s, 86) * moneyEmojis.length)];
        nodes.push({
          key: `money-${i}`,
          kind: "money",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${spin}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "matrix") {
      const cols = 25; // Matrix code columns
      for (let i = 0; i < cols; i++) {
        const left = (i * 100 / cols) + pseudo(i, s, 91) * 2;
        const duration = 3 + pseudo(i, s, 92) * 5; // 3..8s
        const delay = pseudo(i, s, 93) * 8;
        const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const charCount = 15 + Math.floor(pseudo(i, s, 94) * 10); // 15..25 chars
        let stream = "";
        for (let j = 0; j < charCount; j++) {
          stream += chars[Math.floor(pseudo(i * 100 + j, s, 95) * chars.length)];
        }
        nodes.push({
          key: `matrix-${i}`,
          kind: "matrix-column",
          style: {
            left: `${left}%`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: stream,
        });
      }
    }

    if (theme === "cyberpunk") {
      const particles = 40; // Neon particles
      for (let i = 0; i < particles; i++) {
        const left = pseudo(i, s, 101) * 100;
        const top = pseudo(i, s, 102) * 100;
        const size = 2 + pseudo(i, s, 103) * 6; // 2..8px
        const duration = 2 + pseudo(i, s, 104) * 4; // 2..6s
        const delay = pseudo(i, s, 105) * 5;
        const color = pseudo(i, s, 106) > 0.5 ? "#00ffff" : "#ff0080";
        nodes.push({
          key: `cyber-particle-${i}`,
          kind: "cyber-particle",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: color,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }

    if (theme === "vaporwave") {
      const stars = 50; // Retro stars
      for (let i = 0; i < stars; i++) {
        const left = pseudo(i, s, 111) * 100;
        const top = pseudo(i, s, 112) * 60; // Upper 60% of screen
        const size = 2 + pseudo(i, s, 113) * 4;
        const duration = 1.5 + pseudo(i, s, 114) * 2;
        const delay = pseudo(i, s, 115) * 3;
        nodes.push({
          key: `vapor-star-${i}`,
          kind: "vapor-star",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: "✨",
        });
      }
    }

    if (theme === "ocean") {
      const bubbles = 35; // Ocean bubbles
      for (let i = 0; i < bubbles; i++) {
        const left = pseudo(i, s, 121) * 100;
        const size = 8 + pseudo(i, s, 122) * 20; // 8..28px
        const duration = 4 + pseudo(i, s, 123) * 6; // 4..10s
        const delay = pseudo(i, s, 124) * 8;
        nodes.push({
          key: `ocean-bubble-${i}`,
          kind: "ocean-bubble",
          style: {
            left: `${left}vw`,
            width: `${size}px`,
            height: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }

      // Add fish swimming across
      const fishCount = 8;
      for (let i = 0; i < fishCount; i++) {
        const top = 20 + pseudo(i, s, 125) * 60; // 20..80vh
        const size = 14 + pseudo(i, s, 126) * 12; // 14..26px font-size
        const duration = 10 + pseudo(i, s, 127) * 14; // 10..24s
        const delay = pseudo(i, s, 128) * 6;
        const rtl = pseudo(i, s, 129) > 0.5;
        nodes.push({
          key: `ocean-fish-${i}`,
          kind: "ocean-fish",
          style: {
            top: `${top}vh`,
            left: rtl ? '110vw' : '-15vw',
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            animationName: rtl ? 'swim-rtl' : 'swim-ltr',
            transform: rtl ? 'scaleX(-1)' : undefined,
          },
          content: '🐟',
        });
      }

      // Add a couple of dolphins
      const dolphinCount = 2;
      for (let i = 0; i < dolphinCount; i++) {
        const top = 10 + pseudo(i, s, 130) * 40; // 10..50vh
        const size = 24 + pseudo(i, s, 131) * 18; // 24..42px
        const duration = 14 + pseudo(i, s, 132) * 18; // 14..32s
        const delay = pseudo(i, s, 133) * 8;
        const rtl = pseudo(i, s, 134) > 0.5;
        nodes.push({
          key: `ocean-dolphin-${i}`,
          kind: "ocean-dolphin",
          style: {
            top: `${top}vh`,
            left: rtl ? '110vw' : '-15vw',
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            animationName: rtl ? 'swim-rtl' : 'swim-ltr',
            transform: rtl ? 'scaleX(-1)' : undefined,
          },
          content: '🐬',
        });
      }
    }

    if (theme === "sunset") {
      const stars = 80; // Evening stars
      for (let i = 0; i < stars; i++) {
        const left = pseudo(i, s, 131) * 100;
        const top = pseudo(i, s, 132) * 70;
        const size = 1 + pseudo(i, s, 133) * 3;
        const duration = 1 + pseudo(i, s, 134) * 2;
        const delay = pseudo(i, s, 135) * 4;
        nodes.push({
          key: `sunset-star-${i}`,
          kind: "sunset-star",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }

    if (theme === "forest") {
      const leaves = 55; // Falling leaves
      for (let i = 0; i < leaves; i++) {
        const left = pseudo(i, s, 141) * 100;
        const size = 16 + pseudo(i, s, 142) * 12;
        const duration = 8 + pseudo(i, s, 143) * 10;
        const delay = pseudo(i, s, 144) * 15;
        const sway = 2 + pseudo(i, s, 145) * 2;
        const leafEmojis = ["🍃", "🍂", "🌿", "🍁"];
        const glyph = leafEmojis[Math.floor(pseudo(i, s, 146) * leafEmojis.length)];
        nodes.push({
          key: `forest-leaf-${i}`,
          kind: "leaf",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${sway}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "neon") {
      const glows = 30; // Neon glow orbs
      for (let i = 0; i < glows; i++) {
        const left = pseudo(i, s, 151) * 100;
        const top = pseudo(i, s, 152) * 100;
        const size = 20 + pseudo(i, s, 153) * 40; // 20..60px
        const duration = 2 + pseudo(i, s, 154) * 3;
        const delay = pseudo(i, s, 155) * 4;
        const colors = ["#39ff14", "#ff1493", "#00ffff", "#ffff00"];
        const color = colors[Math.floor(pseudo(i, s, 156) * colors.length)];
        nodes.push({
          key: `neon-glow-${i}`,
          kind: "neon-glow",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: color,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }

    if (theme === "retro") {
      const pixels = 25; // Pixel particles
      for (let i = 0; i < pixels; i++) {
        const left = pseudo(i, s, 161) * 100;
        const top = pseudo(i, s, 162) * 100;
        const size = 8 + pseudo(i, s, 163) * 8; // 8..16px blocks
        const duration = 3 + pseudo(i, s, 164) * 5;
        const delay = pseudo(i, s, 165) * 6;
        const colors = ["#ffaa00", "#00adb5", "#ff00aa"];
        const color = colors[Math.floor(pseudo(i, s, 166) * colors.length)];
        nodes.push({
          key: `retro-pixel-${i}`,
          kind: "retro-pixel",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: color,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }

    if (theme === "new-years") {
      const fireworks = 20; // Firework bursts
      for (let i = 0; i < fireworks; i++) {
        const left = 10 + pseudo(i, s, 181) * 80; // 10-90vw
        const duration = 1.5 + pseudo(i, s, 182) * 1; // 1.5-2.5s
        const delay = pseudo(i, s, 183) * 6;
        const colors = ["#FFD700", "#C0C0C0", "#FF69B4", "#00CED1", "#FF4500"];
        const color = colors[Math.floor(pseudo(i, s, 184) * colors.length)];
        nodes.push({
          key: `firework-${i}`,
          kind: "firework",
          style: {
            left: `${left}vw`,
            backgroundColor: color,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            boxShadow: `0 0 10px ${color}`,
          },
          content: null,
        });
      }
    }

    if (theme === "valentines") {
      const hearts = 50; // Floating hearts
      for (let i = 0; i < hearts; i++) {
        const left = pseudo(i, s, 191) * 100;
        const size = 20 + pseudo(i, s, 192) * 16; // 20-36px
        const duration = 12 + pseudo(i, s, 193) * 10; // 12-22s
        const delay = pseudo(i, s, 194) * 15;
        const beat = 0.8 + pseudo(i, s, 195) * 0.6; // 0.8-1.4s
        const heartEmojis = ["❤️", "💖", "💕", "💗", "💓", "💝"];
        const glyph = heartEmojis[Math.floor(pseudo(i, s, 196) * heartEmojis.length)];
        nodes.push({
          key: `heart-${i}`,
          kind: "heart",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${beat}s` },
          content: null,
          innerContent: glyph,
        });
      }
    }

    if (theme === "st-patricks") {
      const clovers = 40; // Falling clovers
      for (let i = 0; i < clovers; i++) {
        const left = pseudo(i, s, 201) * 100;
        const size = 18 + pseudo(i, s, 202) * 14; // 18-32px
        const duration = 10 + pseudo(i, s, 203) * 12; // 10-22s
        const delay = pseudo(i, s, 204) * 18;
        const spin = 3 + pseudo(i, s, 205) * 4; // 3-7s
        nodes.push({
          key: `clover-${i}`,
          kind: "clover",
          style: {
            left: `${left}vw`,
            fontSize: `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${spin}s` },
          content: null,
          innerContent: "☘️",
        });
      }
    }

    if (theme === "easter") {
      const eggs = 25; // Easter eggs
      for (let i = 0; i < eggs; i++) {
        const left = pseudo(i, s, 211) * 100;
        const bottom = 5 + pseudo(i, s, 212) * 90; // 5-95vh from bottom
        const duration = 2 + pseudo(i, s, 213) * 2; // 2-4s
        const delay = pseudo(i, s, 214) * 10;
        const eggEmojis = ["🥚", "🐣", "🐰", "🌷", "🌸"];
        const glyph = eggEmojis[Math.floor(pseudo(i, s, 215) * eggEmojis.length)];
        nodes.push({
          key: `easter-egg-${i}`,
          kind: "easter-egg",
          style: {
            left: `${left}vw`,
            bottom: `${bottom}vh`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: glyph,
        });
      }
      // Add some hopping bunnies
      const bunnies = 8;
      for (let i = 0; i < bunnies; i++) {
        const bottom = 5 + pseudo(i, s, 221) * 40; // 5-45vh from bottom
        const left = pseudo(i, s, 222) * 100;
        const duration = 1.5 + pseudo(i, s, 223); // 1.5-2.5s
        const delay = pseudo(i, s, 224) * 5;
        nodes.push({
          key: `easter-bunny-${i}`,
          kind: "easter-bunny",
          style: {
            left: `${left}vw`,
            bottom: `${bottom}vh`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: "🐰",
        });
      }
    }

    if (theme === "summer") {
      const balls = 12; // Beach balls
      for (let i = 0; i < balls; i++) {
        const left = pseudo(i, s, 231) * 100;
        const bottom = 10 + pseudo(i, s, 232) * 60; // 10-70vh from bottom
        const duration = 2 + pseudo(i, s, 233) * 2; // 2-4s
        const delay = pseudo(i, s, 234) * 8;
        nodes.push({
          key: `beach-ball-${i}`,
          kind: "beach-ball",
          style: {
            left: `${left}vw`,
            bottom: `${bottom}vh`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: "🏐",
        });
      }
    }

    if (theme === "july-4th") {
      const flags = 15; // American flags
      for (let i = 0; i < flags; i++) {
        const top = 10 + pseudo(i, s, 241) * 80; // 10-90vh
        const duration = 8 + pseudo(i, s, 242) * 8; // 8-16s
        const delay = pseudo(i, s, 243) * 12;
        const flutter = 0.5 + pseudo(i, s, 244) * 0.5; // 0.5-1s
        nodes.push({
          key: `flag-${i}`,
          kind: "american-flag",
          style: {
            top: `${top}vh`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          innerStyle: { animationDuration: `${flutter}s` },
          content: null,
          innerContent: "🇺🇸",
        });
      }
      // Add sparkles
      const sparkles = 30;
      for (let i = 0; i < sparkles; i++) {
        const left = pseudo(i, s, 251) * 100;
        const top = pseudo(i, s, 252) * 100;
        const duration = 1 + pseudo(i, s, 253) * 1.5; // 1-2.5s
        const delay = pseudo(i, s, 254) * 8;
        nodes.push({
          key: `sparkle-${i}`,
          kind: "july-sparkle",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }

    // Moonlight: twinkling stars (no shooting stars)
    if (colorTheme === "moonlight") {
      const stars = 160;
      for (let i = 0; i < stars; i++) {
        const left = pseudo(i, s, 101) * 100;
        const top = pseudo(i, s, 102) * 100;
        const size = 1 + Math.floor(pseudo(i, s, 103) * 2);
        const delay = pseudo(i, s, 104) * 6;
        const duration = 2 + pseudo(i, s, 105) * 3;
        nodes.push({
          key: `twinkle-${i}`,
          kind: "twinkle",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
          },
          content: null,
        });
      }
    }

  // Galaxy: dense stars layer
    if (colorTheme === "galaxy") {
      const stars = 220;
      for (let i = 0; i < stars; i++) {
        const left = pseudo(i, s, 121) * 100;
        const top = pseudo(i, s, 122) * 100;
        const size = 1 + Math.floor(pseudo(i, s, 123) * 2);
        const delay = pseudo(i, s, 124) * 8;
        const duration = 2 + pseudo(i, s, 125) * 4;
        nodes.push({
          key: `star-${i}`,
          kind: "star",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${size}px`,
            height: `${size}px`,
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
          },
          content: null,
        });
      }
    }

    // Cloudy sky: drifting clouds
    if (colorTheme === "cloudy-sky") {
      const clouds = 10;
      for (let i = 0; i < clouds; i++) {
        const top = 5 + pseudo(i, s, 131) * 60; // 5..65vh
        const scale = 0.6 + pseudo(i, s, 132) * 0.9; // 0.6..1.5
        const duration = 30 + pseudo(i, s, 133) * 50; // slow
        const delay = -pseudo(i, s, 134) * duration; // staggered
        nodes.push({
          key: `cloud-${i}`,
          kind: "cloud",
          style: {
            top: `${top}vh`,
            transform: `scale(${scale})`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          },
          content: null,
        });
      }
    }

    // Cloudy night: darker clouds
    if (colorTheme === "cloudy-night") {
      const clouds = 10;
      for (let i = 0; i < clouds; i++) {
        const top = 5 + pseudo(i, s, 151) * 60; // 5..65vh
        const scale = 0.6 + pseudo(i, s, 152) * 0.9; // 0.6..1.5
        const duration = 35 + pseudo(i, s, 153) * 45; // slower
        const delay = -pseudo(i, s, 154) * duration; // staggered
        nodes.push({
          key: `nightcloud-${i}`,
          kind: "cloud",
          style: {
            top: `${top}vh`,
            transform: `scale(${scale})`,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            opacity: 0.4, // darker
          },
          content: null,
        });
      }
    }

  // Windows 95: floating windows
    if (colorTheme === "windows-95") {
      const wins = 3;
      for (let i = 0; i < wins; i++) {
        const left = 6 + pseudo(i, s, 141) * 70; // 6..76vw
        const top = 8 + pseudo(i, s, 142) * 60; // 8..68vh
        const w = 220 + Math.floor(pseudo(i, s, 143) * 180);
        const h = 120 + Math.floor(pseudo(i, s, 144) * 140);
        const rot = -3 + pseudo(i, s, 145) * 6; // -3..3deg
        nodes.push({
          key: `win-${i}`,
          kind: "win95-window",
          style: {
            left: `${left}vw`,
            top: `${top}vh`,
            width: `${w}px`,
            height: `${h}px`,
            transform: `rotate(${rot}deg)`,
          },
          content: null,
        });
      }
    }

    return nodes;
  }, [theme, s, colorTheme]);

  // Mouse interaction disabled

  if (!items.length) return null;

  return (
    <div className="theme-decorations">
      {/* Special background layers for certain color themes */}
      {colorTheme === "moonlight" && (
        <div className="moonlight-layer">
          <div className="moon" />
        </div>
      )}
      {colorTheme === "cloudy-night" && (
        <div className="moonlight-layer night">
          <div className="moon" />
        </div>
      )}
      {colorTheme === "galaxy" && (
        <div className="galaxy-layer">
          <div className="nebula nebula-a" />
          <div className="nebula nebula-b" />
        </div>
      )}
      {colorTheme === "mirrors-95" && (
        <div className="win95-wallpaper" />
      )}
      {items.map((item) => {
        return (
          <div key={item.key}>
            {item.kind === "snow" && (
              <div className="snowflake" style={item.style}>
                <span className="snowflake-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "candy" && (
              <div className="candy" style={item.style}>
                <span className="candy-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "bat" && (
              <div className="bat" style={item.style}>
                <span className="bat-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "pumpkin" && (
              <div className="pumpkin" style={item.style}>{item.content}</div>
            )}
            {item.kind === "turkey" && (
              <div className="turkey" style={item.style}>{item.content}</div>
            )}
            {item.kind === "leaf" && (
              <div className="leaf" style={item.style}>{item.content}</div>
            )}
            {item.kind === "cat" && (
              <div className="cat" style={item.style}>
                <span className="cat-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "dog" && (
              <div className="dog" style={item.style}>
                <span className="dog-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "twinkle" && (
              <div className="twinkle" style={item.style} />
            )}
            {item.kind === "shooting" && (
              <div className="shooting-star" style={item.style} />
            )}
            {item.kind === "cloud" && (
              <div className="cloud" style={item.style}>
                <svg viewBox="0 0 64 32" width="160" height="80" aria-hidden>
                  <path d="M10 24c-6 0-10-3-10-8s5-8 10-8c2 0 4 .6 6 1.7C18 4.5 22 2 26.5 2 33 2 38 7 38 13.5V14c1.8-.6 3.7-1 5.7-1 7.2 0 13.3 4.3 14.3 10 3.7 0 6 2.8 6 6s-2.3 6-6 6H10c-6 0-10-3-10-8s4-7 10-7z" fill="white" fillOpacity="0.85" />
                </svg>
              </div>
            )}
            {item.kind === "win95-window" && (
              <div className="win95-window" style={item.style}>
                <div className="win95-titlebar">
                  <div className="win95-title">My Computer</div>
                  <div className="win95-buttons">
                    <span className="btn" />
                    <span className="btn" />
                    <span className="btn" />
                  </div>
                </div>
                <div className="win95-body" />
              </div>
            )}
            {item.kind === "star" && (
              <div className="star" style={item.style} />
            )}
            {item.kind === "raindrop" && (
              <div className="raindrop" style={item.style} />
            )}
            {item.kind === "lightning" && (
              <div className="lightning" style={item.style} />
            )}
            {item.kind === "butterfly" && (
              <div className="butterfly" style={item.style}>
                <span className="butterfly-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "money" && (
              <div className="money" style={item.style}>
                <span className="money-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "matrix-column" && (
              <div className="matrix-column" style={item.style}>{item.content}</div>
            )}
            {item.kind === "cyber-particle" && (
              <div className="cyber-particle" style={item.style} />
            )}
            {item.kind === "vapor-star" && (
              <div className="vapor-star" style={item.style}>{item.content}</div>
            )}
            {item.kind === "ocean-bubble" && (
              <div className="ocean-bubble" style={item.style} />
            )}
            {item.kind === "ocean-fish" && (
              <div className="ocean-fish" style={item.style}>{item.content}</div>
            )}
            {item.kind === "ocean-dolphin" && (
              <div className="ocean-dolphin" style={item.style}>{item.content}</div>
            )}
            {item.kind === "sunset-star" && (
              <div className="sunset-star" style={item.style} />
            )}
            {item.kind === "neon-glow" && (
              <div className="neon-glow" style={item.style} />
            )}
            {item.kind === "retro-pixel" && (
              <div className="retro-pixel" style={item.style} />
            )}
            {item.kind === "club-spotlight" && (
              <div className="club-spotlight" style={item.style} />
            )}
            {item.kind === "club-neon" && (
              <div className="club-neon" style={item.style} />
            )}
            {item.kind === "club-strobe" && (
              <div className="club-strobe" style={item.style} />
            )}
            {item.kind === "club-stage" && (
              <div className="club-stage" style={item.style} />
            )}
            {item.kind === "club-dancer" && (
              <div className="club-dancer" style={item.style} />
            )}
            {item.kind === "firework" && (
              <div className="firework" style={item.style} />
            )}
            {item.kind === "heart" && (
              <div className="heart" style={item.style}>
                <span className="heart-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "clover" && (
              <div className="clover" style={item.style}>
                <span className="clover-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "easter-egg" && (
              <div className="easter-egg" style={item.style}>{item.content}</div>
            )}
            {item.kind === "easter-bunny" && (
              <div className="easter-bunny" style={item.style}>{item.content}</div>
            )}
            {item.kind === "beach-ball" && (
              <div className="beach-ball" style={item.style}>{item.content}</div>
            )}
            {item.kind === "american-flag" && (
              <div className="american-flag" style={item.style}>
                <span className="american-flag-inner" style={item.innerStyle}>{item.innerContent}</span>
              </div>
            )}
            {item.kind === "july-sparkle" && (
              <div className="july-sparkle" style={item.style} />
            )}
          </div>
        );
      })}
      {/* Summer sun ray decoration */}
      {theme === "summer" && <div className="sun-ray" />}
    </div>
  );
}
