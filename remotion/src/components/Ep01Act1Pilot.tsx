import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ComplianceWatermark } from "./ComplianceWatermark";

export const EP01_ACT1_FPS = 24;
export const EP01_ACT1_WIDTH = 1080;
export const EP01_ACT1_HEIGHT = 1920;

// Exact 1:1 native 24fps timeline (calibrated to measured v2 CFR streams & pauses)
const P1_START = 0;
const P1_DUR = 241; // 10.04s (S01 + S02, holding dark tablet back shell; clean tail splice)
const GAP_START = P1_START + P1_DUR; // 241
const GAP_DUR = 2; // 0.08s ultra-snappy black slam-cut into triple explosion
const S03A_START = GAP_START + GAP_DUR; // 243
const S03A_DUR = 10; // 0.42s Hit 1 (Beat @ f02): new local white-phosphorus + KClO3 beaker fire-shatter (authentic audio locked @ f02)
const S03B_START = S03A_START + S03A_DUR; // 253
const S03B_DUR = 10; // 0.42s Hit 2 (Beat @ f02, +10f=144BPM): CO reduction glass tube shatter (authentic audio locked @ f02)
const S03C_START = S03B_START + S03B_DUR; // 263
const S03C_DUR = 13; // 0.54s Hit 3 (Beat @ f02, +10f=144BPM): Dust explosion giant fireball engulfing screen (authentic audio locked @ f02)
const P2_OFFSET = 8; // Trim f00..f07 (literal CGI fire + pre-thud) -> starts cleanly on f08 blink/recoil
const P2_START = S03C_START + S03C_DUR; // 276 (33f = 1.375s tight, rhythmic 砰-砰-轰!)
const P2_DUR = 217 - P2_OFFSET; // 209 frames (8.71s: S04 + S05 + S06)
export const EP01_ACT1_TOTAL_FRAMES = P2_START + P2_DUR; // 485 frames (~20.21s @ 24fps)

interface SubItem {
  from: number;
  to: number;
  text: string;
  highlight?: boolean;
}

// Calibrated to exact 20ms RMS pause boundaries & listened Mandarin syllables
const SUBTITLES: SubItem[] = [
  // Part 1: S01 (Mom) + S02 (Dad)
  { from: 8, to: 40, text: "你别乱接电线、乱加热啊" },
  { from: 43, to: 67, text: "也不怕把实验烧炸了！" },
  { from: 81, to: 102, text: "你脑子进水了吧？" },
  { from: 109, to: 144, text: "一个平板软件哪有真实验室的效果" },
  { from: 152, to: 178, text: "全是提前录好的假动画！" },
  { from: 183, to: 213, text: "我偏要乱接电线、乱倒试剂" },
  { from: 215, to: 241, text: "你看它不照样播标准答案！" },
  // Part 2: S04 (Dad shock, new line!) + S05 (desk + phone) + S06 (selfie rant)
  { from: P2_START + 4, to: P2_START + 18, text: "哎哟我去！", highlight: true },
  { from: P2_START + 21, to: P2_START + 39, text: "怎么真的爆炸了？！", highlight: true },
  { from: P2_START + 43, to: P2_START + 78, text: "这什么破软件，乱出故障吓唬人的吧！" },
  { from: P2_START + 80, to: P2_START + 126, text: "今天我真得发个视频\n吐槽一下这家NB实验室！" },
  { from: P2_START + 129, to: P2_START + 155, text: "动不动就烧电路、炸烧杯" },
  { from: P2_START + 156, to: P2_START + 172, text: "把我娃都吓一跳" },
  { from: P2_START + 174, to: P2_START + 194, text: "纯属乱编糊弄人！", highlight: true },
  { from: P2_START + 196, to: P2_START + 209, text: "大伙评评理！", highlight: true },
];

const RealExplosionPOV: React.FC<{
  videoSrc: string;
  durationInFrames: number;
  shakeSeed?: number;
  shakeAmp?: number;
}> = ({ videoSrc, durationInFrames, shakeSeed = 1, shakeAmp = 1.0 }) => {
  const f = useCurrentFrame();
  // Slight push-in (1.08 -> 1.18) punches explosion center forward & 100% crops any tilted raw app border slivers
  const innerZoom = interpolate(f, [0, 2, durationInFrames], [1.08, 1.12, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const frameZoom = interpolate(f, [0, durationInFrames], [1.0, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Crisp 5-frame damped physical impact tremor phase-locked DEAD-ON f02 detonation beat!
  const impactDecay =
    f >= 2 && f <= 6
      ? interpolate(f, [2, 3, 5, 6], [1.0, 0.72, 0.25, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const shakeX = Math.sin((f + shakeSeed * 3) * 2.9) * 13 * shakeAmp * impactDecay;
  const shakeY = Math.cos((f + shakeSeed * 5) * 3.4) * 10 * shakeAmp * impactDecay;
  // Tight 2-frame impact flash inside iPad viewport right on the f02 beat
  const flashOpacity = f === 2 ? 0.22 * shakeAmp : f === 3 ? 0.08 * shakeAmp : 0;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 48%, #1d1a18 0%, #090a0d 70%, #040405 100%)",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Subtle blurred dark ambient backdrop */}
      <AbsoluteFill style={{ opacity: 0.3, filter: "blur(32px)", transform: "scale(1.35)" }}>
        <OffthreadVideo
          src={staticFile(videoSrc)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      {/* Crisp POV dark iPad frame showing the exact real NB Lab explosion */}
      <div
        style={{
          width: 1036,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${frameZoom})`,
          backgroundColor: "#0c0d10",
          borderRadius: 34,
          padding: 15,
          border: "2.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.92), 0 0 56px rgba(255,140,40,0.22)",
          zIndex: 2,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "1600 / 1112",
            borderRadius: 20,
            overflow: "hidden",
            backgroundColor: "#000",
          }}
        >
          <OffthreadVideo
            src={staticFile(videoSrc)}
            volume={1.0}
            playbackRate={1}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${innerZoom})`,
            }}
          />
          {flashOpacity > 0.005 && (
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(255,244,210,0.95) 0%, rgba(255,168,64,0.45) 55%, rgba(255,110,20,0) 88%)",
                mixBlendMode: "screen",
                opacity: flashOpacity,
                pointerEvents: "none",
              }}
            />
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Ep01Act1Pilot: React.FC<{ showWatermark?: boolean }> = ({
  showWatermark = true,
}) => {
  const frame = useCurrentFrame();
  const activeSub = SUBTITLES.find((s) => frame >= s.from && frame < s.to);

  // Brief fade-out to black right before S03 explosion (last 2 frames of Part 1)
  const preBlackOpacity = interpolate(frame, [P1_DUR - 2, P1_DUR], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Yellow engine annotation spans S03 real explosions through exact S04->S05 cut (local f79)
  const showEngineTag = frame >= S03A_START && frame < P2_START + 79;
  // Restrained brief bottom-up amber screen-reflection flash on S04 opening (~0.21s only, zero literal flames)
  const p2LocalFrame = frame - P2_START;
  const s04ScreenFlashOpacity =
    p2LocalFrame >= 0 && p2LocalFrame <= 5
      ? interpolate(p2LocalFrame, [0, 1, 3, 5], [0.3, 0.22, 0.08, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      {/* Part 1: S01 (holding dark tablet back shell) + S02 (arrogant provocation, clean tail line) */}
      <Sequence from={P1_START} durationInFrames={P1_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act1_v2_part1_fixed_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {preBlackOpacity > 0.01 && (
          <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${preBlackOpacity})` }} />
        )}
      </Sequence>

      {/* S03 Real NB Lab Rapid-Fire Triple Explosion (3 distinct native 2360x1640 hits, 1.375s 144BPM 砰-砰-轰!, 0ms audio-visual lock) */}
      <Sequence from={S03A_START} durationInFrames={S03A_DUR}>
        <RealExplosionPOV
          videoSrc="product/s03_v9_boom1_white_phos_24fps.mp4"
          durationInFrames={S03A_DUR}
          shakeSeed={1}
          shakeAmp={0.95}
        />
      </Sequence>
      <Sequence from={S03B_START} durationInFrames={S03B_DUR}>
        <RealExplosionPOV
          videoSrc="product/s03_v9_boom2_co_tube_24fps.mp4"
          durationInFrames={S03B_DUR}
          shakeSeed={2}
          shakeAmp={1.08}
        />
      </Sequence>
      <Sequence from={S03C_START} durationInFrames={S03C_DUR}>
        <RealExplosionPOV
          videoSrc="product/s03_v9_boom3_dust_fireball_24fps.mp4"
          durationInFrames={S03C_DUR}
          shakeSeed={3}
          shakeAmp={1.25}
        />
      </Sequence>

      {/* Part 2: S04 (trimmed past CGI flame, restrained 0.21s screen-reflection flash + new line!) + S05 + S06 */}
      <Sequence from={P2_START} durationInFrames={P2_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act1_v2_part2_24fps.mp4")}
          startFrom={P2_OFFSET}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {s04ScreenFlashOpacity > 0.005 && (
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse 90% 68% at 50% 84%, rgba(255, 175, 72, 0.92) 0%, rgba(255, 120, 32, 0.45) 45%, rgba(255, 80, 10, 0) 78%)",
              mixBlendMode: "screen",
              opacity: s04ScreenFlashOpacity,
              pointerEvents: "none",
            }}
          />
        )}
      </Sequence>

      {/* S03-S04 Right-Bottom Yellow Engine Annotation */}
      {showEngineTag && (
        <div
          style={{
            position: "absolute",
            bottom: 510,
            right: 48,
            zIndex: 6,
            padding: "8px 18px",
            borderRadius: 10,
            backgroundColor: "rgba(0, 0, 0, 0.58)",
            border: "1px solid rgba(255, 224, 102, 0.45)",
          }}
        >
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: "#ffe066",
              letterSpacing: 1,
              textShadow: "0 2px 8px rgba(0,0,0,0.9)",
            }}
          >
            *真实理化引擎实时演算
          </span>
        </div>
      )}

      {/* Safe-Zone Centered Short-Drama Subtitles */}
      {activeSub && (
        <div
          style={{
            position: "absolute",
            bottom: 345,
            left: 52,
            right: 52,
            textAlign: "center",
            pointerEvents: "none",
            zIndex: 8,
          }}
        >
          <span
            style={{
              display: "inline-block",
              whiteSpace: "pre-line",
              fontSize: 50,
              fontWeight: 900,
              color: activeSub.highlight ? "#ffe45e" : "#ffffff",
              lineHeight: 1.32,
              padding: "6px 18px",
              textShadow:
                "0 4px 14px rgba(0,0,0,0.96), 3px 3px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000",
            }}
          >
            {activeSub.text}
          </span>
        </div>
      )}

      {showWatermark && <ComplianceWatermark />}
    </AbsoluteFill>
  );
};
