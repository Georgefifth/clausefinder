import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useVideoConfig } from "remotion";
import timeline from "../../timeline.json";
import detectedTheme from "../../capture/detected-theme.json";
import { resolveTheme } from "./kit/themes.js";
import {
  BenchmarkBars,
  CallbackClosing,
  CardFlipStamp,
  CaptionBar,
  FullBleedStage,
  LiveDataFlow,
  SceneTransition,
  ThemeRoot,
} from "./kit/primitives.jsx";

const FPS = 30;

const theme = resolveTheme(detectedTheme, "editorial-light");

/* ---------------- slide content (every number is in project/claims.md) ------- */

function HookSlide() {
  return (
    <CardFlipStamp
      brand="ClauseFinder"
      kicker="Every sign-up asks the same thing"
      headline="You agreed to all of this."
      subline="Nobody reads the wall of legal text. Now it can't hide."
      frontCard={{
        tag: "APP SIGN-UP",
        badge: "Discord ToS",
        title: "Review the Terms of Service",
        meta: "9,769 words · effective December 15, 2026",
        rows: [
          { label: "Document", value: "Terms of Service" },
          { label: "Length", value: "9,769 words" },
          { label: "Your choice", value: "Tap Accept to continue" },
        ],
      }}
      backCard={{
        tag: "THE BURIED CLAUSES",
        title: "What you actually agreed to",
        detail: "Binding arbitration. A class-action waiver. Termination at any time.",
        quote: "…we reserve the right to suspend or terminate your account … for any reason…",
        source: "Discord Terms of Service — flagged as TRM-1, Serious",
      }}
      stampText="FLAGGED"
      stampTone="danger"
      flipAtFrame={60}
      stampAtFrame={105}
    />
  );
}

function ArchSlide() {
  return (
    <LiveDataFlow
      brand="ClauseFinder"
      kicker="How it works"
      headline="Your text, 51 deterministic rules, zero black boxes"
      steps={[
        {
          phase: "01",
          title: "Paste the terms",
          body: "The whole document stays in your browser tab — nothing is uploaded.",
        },
        {
          phase: "02",
          title: "51 deterministic rules",
          body: "Sentence patterns with negation guards run client-side. No AI calls, no backend.",
        },
        {
          phase: "03",
          title: "Ranked findings",
          body: "Verbatim quote, plain-English meaning, one action — verifiable by eye.",
        },
      ]}
      sampleStates={[
        { label: "Pasted text", fields: { words: "9,769", uploads: "0", leaves_tab: "no" } },
        { label: "Rule match", fields: { rule: "ARB-1", engine: "client-side", ai_calls: "0" } },
        { label: "Finding", fields: { quote: "verbatim", meaning: "plain English", action: "one step" } },
      ]}
      stepFrames={[0, 140, 285]}
      footerStats={[
        { label: "Rules", value: "51" },
        { label: "False positives", value: "2.3%" },
        { label: "Uploads", value: "0" },
      ]}
    />
  );
}

function ProofSlide() {
  return (
    <BenchmarkBars
      brand="ClauseFinder"
      kicker="Measured before the UI existed"
      headline="132 flags across six real policies — 2.3% false positives"
      bars={[
        {
          label: "Verified flags on six real policies",
          note: "Apple · Discord · Google · Microsoft · Spotify · Steam",
          value: 132,
          maxValue: 132,
          displayValue: "132",
        },
        {
          label: "False positives",
          note: "The kill threshold was 25%",
          value: 2.3,
          maxValue: 25,
          displayValue: "2.3%",
        },
        {
          label: "Arbitration / indemnity / unilateral-change / termination clauses missed",
          note: "Every big-4 clause caught",
          value: 0,
          maxValue: 132,
          displayValue: "0",
        },
      ]}
      limitations={[
        "Validated on six real policies — other policies may read differently.",
        "A reading aid, not legal advice.",
      ]}
      sourceNote="evidence/ruleset-validation/report.md — in the public repo"
    />
  );
}

function CloseSlide() {
  return (
    <CallbackClosing
      brand="ClauseFinder"
      headline="Paste it before you click agree."
      subline="The next terms of service you're about to accept — read in seconds."
      delta={{ beforeLabel: "Reading by hand", beforeValue: "49 min", afterLabel: "ClauseFinder", afterValue: "seconds" }}
      liveUrl="https://devwoc.vercel.app"
      repoUrl="https://github.com/Georgefifth/clausefinder"
      footnote="Not legal advice — a reading aid that shows what the words say."
    />
  );
}

/* ---------------- live beats ------------------------------------------------- */

const LIVE_PRESENTATION = {
  landing: {
    zoom: [{ fromFrame: 150, scale: 1.08, originX: 30, originY: 55 }],
    cornerPill: { kicker: "Real example", text: "Discord's real Terms of Service excerpt", position: "bottom-right" },
  },
  cards: {
    zoom: [{ fromFrame: 20, scale: 1.1, originX: 32, originY: 52 }],
    cornerPill: { kicker: "Every flag", text: "Exact sentence · rule · meaning · one action", position: "bottom-right" },
  },
  jump: {
    zoom: [{ fromFrame: 70, scale: 1.14, originX: 72, originY: 48 }],
    cornerPill: { kicker: "Verify it", text: "The sentence lights up in your own text", position: "bottom-left" },
  },
  copy: {
    zoom: [{ fromFrame: 34, scale: 1.12, originX: 50, originY: 18 }],
    cornerPill: { kicker: "Share it", text: "Plain-text report, ready to send", position: "bottom-right" },
  },
  "own-text": {
    zoom: [{ fromFrame: 250, scale: 1.07, originX: 30, originY: 55 }],
    cornerPill: { kicker: "Real policy", text: "Steam Subscriber Agreement, pasted in full", position: "bottom-right" },
  },
};

function LiveBeat({ beat }) {
  const presentation = LIVE_PRESENTATION[beat.id] || {};
  return (
    <FullBleedStage
      videoSrc={`clip-${beat.segment}.mp4`}
      zoomKeyframes={presentation.zoom || []}
      clickFrames={(beat.focusFrames || []).map((f) => f.frame)}
      cornerPill={presentation.cornerPill || null}
      topBar={{ brand: "ClauseFinder", context: "devwoc.vercel.app", badge: "Live" }}
    />
  );
}

function SlideBeat({ beat }) {
  switch (beat.id) {
    case "hook":
      return <HookSlide />;
    case "arch":
      return <ArchSlide />;
    case "proof":
      return <ProofSlide />;
    case "close":
      return <CloseSlide />;
    default:
      return null;
  }
}

/* ---------------- composition ----------------------------------------------- */

function DemoVideo() {
  const { fps } = useVideoConfig();
  return (
    <ThemeRoot theme={theme}>
      <AbsoluteFill style={{ backgroundColor: theme.stageBg }}>
        {timeline.beats.map((beat) => (
          <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames} name={beat.id}>
            <SceneTransition
              durationInFrames={beat.frames}
              fadeInFrames={10}
              fadeOutFrames={10}
              slidePx={8}
            >
              {beat.kind === "live" ? <LiveBeat beat={beat} /> : <SlideBeat beat={beat} />}
            </SceneTransition>
          </Sequence>
        ))}
        <Audio src={staticFile(timeline.mixAudioFile)} />
        <CaptionBar captions={timeline.captions} fps={fps} mode="slim-bottom" />
      </AbsoluteFill>
    </ThemeRoot>
  );
}

export function RemotionRoot() {
  return (
    <Composition
      id="demo"
      component={DemoVideo}
      durationInFrames={timeline.frames}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
}
