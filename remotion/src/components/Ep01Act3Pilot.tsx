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
import { CompactMicroTabletPip } from "./V7SegmentPreviews";

export const EP01_ACT3_FPS = 24;
export const EP01_ACT3_WIDTH = 1080;
export const EP01_ACT3_HEIGHT = 1920;

// Exact 1:1 native 24fps CFR timeline for Flagship Seedance 2.5 (480P) Reworked Act 3 (S15-S23)
const P1_START = 0;
const P1_DUR = 169; // 7.04s: NEW rework_s15 ("真实物理化学引擎" crystal clear!)
const P2_START = P1_START + P1_DUR; // 169
const P2_DUR = 169; // 7.04s: Preserved S16 uniform teen & tea-drinking dad
const P3_START = P2_START + P2_DUR; // 338
const P3_DUR = 193; // 8.04s: NEW rework_s17 cafe besties (coffee on table, co-watching phone first then chatting!)
const P4_START = P3_START + P3_DUR; // 531
const P4_DUR = 289; // 12.04s: NEW rework_s18_s19 sunset park bench couple (2-stage emotional arc + "上千个数字器材"!)
const P5A_START = P4_START + P4_DUR; // 820
const P5A_DUR = 145; // 6.04s: NEW rework_s20 daytime real school classroom teacher (green chalkboard + textbooks + red pen!)
const P5B_START = P5A_START + P5A_DUR; // 965
const P5B_OFFSET = 144; // Preserved S21 dad-of-2 from ep01_act3_s25_p5_24fps.mp4
const P5B_DUR = 241 - P5B_OFFSET; // 97f = 4.04s
const P6_START = P5B_START + P5B_DUR; // 1062
const P6_DUR = 145; // 6.04s: Preserved S22-S23 locked C04 mom + C05 boy
export const EP01_ACT3_TOTAL_FRAMES = P6_START + P6_DUR; // 1207 frames (50.29s @ 24fps)

interface SubItem {
  from: number;
  to: number;
  text: string;
  highlight?: boolean;
}

// Calibrated strictly to measured 20ms speech bursts
const SUBTITLES: SubItem[] = [
  // P1: NEW rework_s15
  { from: 6, to: 62, text: "不是，我以为这个价格\n就是看一个科普的视频" },
  { from: 65, to: 114, text: "你给我按真实物理化学引擎实时演算？", highlight: true },
  { from: 119, to: 165, text: "连短路烧灯泡都能自己DIY试出来？！", highlight: true },
  // P2: Preserved S16
  { from: P2_START + 6, to: P2_START + 86, text: "爸，学校实验室根本不敢让我们\n乱接电路、乱配试剂" },
  { from: P2_START + 94, to: P2_START + 135, text: "它居然能让我在家随便试错" },
  { from: P2_START + 139, to: P2_START + 169, text: "还不用考虑器材损耗？", highlight: true },
  // P3: NEW rework_s17 cafe besties
  { from: P3_START + 6, to: P3_START + 55, text: "拿假动画糊弄人的软件见多了" },
  { from: P3_START + 61, to: P3_START + 130, text: "头回见因为做得太像真实验室\n出来道歉的", highlight: true },
  { from: P3_START + 134, to: P3_START + 183, text: "这么较真的研发团队真不多见了" },
  // P4: NEW rework_s18_s19_v2 sunset park bench couple (100% realistic acting, 0 eye glow, 0 ding SFX)
  { from: P4_START + 3, to: P4_START + 57, text: "老公，咱娃不就是上课总是听不懂吗？" },
  { from: P4_START + 61, to: P4_START + 92, text: "老师说光死背结论没用" },
  { from: P4_START + 92, to: P4_START + 122, text: "得亲手做一遍才行" },
  { from: P4_START + 131, to: P4_START + 147, text: "真的假的？" },
  { from: P4_START + 155, to: P4_START + 195, text: "外面买套器材就要花好几百呢……" },
  { from: P4_START + 210, to: P4_START + 274, text: "那这个随时就能做实验\n还有上千个数字器材？", highlight: true },
  { from: P4_START + 276, to: P4_START + 289, text: "赶紧安排！", highlight: true },
  // P5A: NEW rework_s20 school classroom teacher
  { from: P5A_START + 3, to: P5A_START + 48, text: "操作步骤和教材完全同步" },
  { from: P5A_START + 53, to: P5A_START + 108, text: "还能做很多现实生活中做不了的实验", highlight: true },
  { from: P5A_START + 112, to: P5A_START + 145, text: "我先给班里孩子推荐一下" },
  // P5B: Preserved S21 dad-of-2
  { from: P5B_START + 8, to: P5B_START + 36, text: "孩子自己就能探索" },
  { from: P5B_START + 39, to: P5B_START + 97, text: "大宝做理化、小宝做科学\n太省心了！" },
  // P6: Preserved S22-S23 Callback mom & boy
  { from: P6_START + 10, to: P6_START + 91, text: "妈妈，我也想亲手做\n发光电路和化学实验！" },
  { from: P6_START + 105, to: P6_START + 141, text: "好好好，马上给你开！", highlight: true },
];

export const Ep01Act3Pilot: React.FC<{ showWatermark?: boolean }> = ({
  showWatermark = true,
}) => {
  const frame = useCurrentFrame();
  const activeSub = SUBTITLES.find((s) => frame >= s.from && frame < s.to);

  // Yellow Banner 1 (S19): "光死背结论听不懂理科原理，家长们太懂了"
  const showBanner1 = frame >= P4_START + 130 && frame < P5A_START;
  // Yellow Banner 2 (S20-S23): "越来越多家长发现了这个宝藏虚拟实验室"
  const showBanner2 = frame >= P5A_START && frame < EP01_ACT3_TOTAL_FRAMES;

  // Subtle cinematic push-in right as husband's eyes light up turning to wife (f205..289) & S23 mom comforting boy
  const p4Local = frame - P4_START;
  const p4Scale =
    p4Local >= 205
      ? interpolate(p4Local, [205, P4_DUR], [1.0, 1.07], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  const p6Local = frame - P6_START;
  const p6Scale =
    p6Local >= 98
      ? interpolate(p6Local, [98, P6_DUR], [1.0, 1.07], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      <Sequence from={P1_START} durationInFrames={P1_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_s15_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      <Sequence from={P2_START} durationInFrames={P2_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act3_s25_p2_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      <Sequence from={P3_START} durationInFrames={P3_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_s17_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      <Sequence from={P4_START} durationInFrames={P4_DUR}>
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <OffthreadVideo
            src={staticFile("shots/rework_s18_s19_v2_24fps.mp4")}
            playbackRate={1}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${p4Scale})`,
            }}
          />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={P5A_START} durationInFrames={P5A_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_s20_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* V7 Approved Compact Floating Micro-Experiment Tablet PIP over teacher's chest (3D Electric Field + Electrochemistry Galvanic Cell) */}
      <Sequence from={P5A_START + 48} durationInFrames={88}>
        <CompactMicroTabletPip />
      </Sequence>

      <Sequence from={P5B_START} durationInFrames={P5B_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act3_s25_p5_24fps.mp4")}
          startFrom={P5B_OFFSET}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      <Sequence from={P6_START} durationInFrames={P6_DUR}>
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <OffthreadVideo
            src={staticFile("shots/ep01_act3_s25_p6_24fps.mp4")}
            playbackRate={1}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${p6Scale})`,
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Two Highlight Yellow Narrative Banners */}
      {(showBanner1 || showBanner2) && (
        <div
          style={{
            position: "absolute",
            top: 230,
            left: 40,
            right: 40,
            textAlign: "center",
            zIndex: 7,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "12px 26px",
              borderRadius: 14,
              backgroundColor: "rgba(10, 12, 16, 0.72)",
              border: "1.5px solid rgba(255, 224, 102, 0.6)",
              fontSize: 36,
              fontWeight: 900,
              color: "#ffe45e",
              letterSpacing: 1,
              textShadow: "0 3px 10px rgba(0,0,0,0.95)",
            }}
          >
            {showBanner1
              ? "光死背结论听不懂理科原理，家长们太懂了"
              : "越来越多家长发现了这个宝藏虚拟实验室"}
          </span>
        </div>
      )}

      {/* Safe-Zone Centered Short-Drama Subtitles */}
      {activeSub && (
        <div
          style={{
            position: "absolute",
            bottom: 345,
            left: 48,
            right: 48,
            textAlign: "center",
            pointerEvents: "none",
            zIndex: 8,
          }}
        >
          <span
            style={{
              display: "inline-block",
              whiteSpace: "pre-line",
              fontSize: 48,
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
