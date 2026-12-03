import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ComplianceWatermark } from "./ComplianceWatermark";

export const EP01_ACT5_FPS = 24;
export const EP01_ACT5_WIDTH = 1080;
export const EP01_ACT5_HEIGHT = 1920;

// Exact 1:1 native 24fps CFR timeline for Flagship Seedance 2.5 (480P) Reworked Act 5
// Order: S28-S30 -> NEW S31-S33 (complete w/ "就容易多了"!) -> S34 -> NEW S36-S38 (串并联清晰+物理卷子+去"妈") -> Grand Finale S35!
const P1_START = 0;
const P1_DUR = 241; // 10.04s: Preserved S28 Son + S29 real NB Lab 3-clip overlay + S30 Study Dad
const S29_START = 87;
const S29_1_DUR = 28; // Water rocket
const S29_2_DUR = 28; // Convex lens
const S29_3_DUR = 28; // Zinc-copper galvanic cell

const P2A_START = P1_START + P1_DUR; // 241
const P2A_DUR = 217; // 9.04s: NEW rework_s31_s33_24fps.mp4 (complete monologue including "就容易多了" + sunlit boy eureka close-up!)
const S31_DUR = 54; // local 0..54: Measure power steps (69f source)
const S32_1_DUR = 22; // local 54..76: Light dispersion (36f source)
const S32_2_DUR = 43; // local 76..119: Power data readout (50f source)
const S33_1_DUR = 31; // local 119..150: Star map (39f source) -> reveals unobstructed sunlit boy eureka close-up f150..f217 (2.79s!)

const P2S34_START = P2A_START + P2A_DUR; // 458
const P2S34_OFFSET = 201; // Preserved S34 Study Dad watching son & turning to camera
const P2S34_DUR = 108; // 4.50s (f201..f309 of ep01_act5_s25_p2_24fps.mp4)

const P3_START = P2S34_START + P2S34_DUR; // 566
const P3_DUR = 241; // 10.04s: NEW rework_act5_p3_24fps.mp4 (clear 串并联 + printed physics exam paper + boy looking at Dad w/o "妈")

const P2B_START = P3_START + P3_DUR; // 807
const P2B_OFFSET = 309; // Preserved S35 Study Dad solo warm direct-to-camera GRAND-FINALE LAST LINE CTA!
const P2B_DUR = 409 - P2B_OFFSET; // 100f = 4.17s

export const EP01_ACT5_TOTAL_FRAMES = P2B_START + P2B_DUR; // 907 frames (37.79s @ 24fps)

interface SubItem {
  from: number;
  to: number;
  text: string;
  highlight?: boolean;
}

// Calibrated strictly to measured 20ms speech bursts
const SUBTITLES: SubItem[] = [
  // P1: S28 Son + S29 Dad VO + S30 Dad
  { from: 7, to: 22, text: "爸你快看" },
  { from: 25, to: 80, text: "像这种做不了的实验\n这里面竟然有2000多个", highlight: true },
  { from: 88, to: 129, text: "这么多专业实验器材全套配齐" },
  { from: 131, to: 169, text: "既能按课本一步步练同步实验" },
  { from: 174, to: 239, text: "还能切到DIY模式\n自己搭电路、换试剂自由探究！", highlight: true },
  // P2A: NEW rework_s31_s33 (complete with "就容易多了"!)
  { from: P2A_START + 2, to: P2A_START + 52, text: "我们把科学家当年做过的所有的步骤" },
  { from: P2A_START + 58, to: P2A_START + 94, text: "看过的现象，还有数据" },
  { from: P2A_START + 98, to: P2A_START + 119, text: "全都重走一遍", highlight: true },
  { from: P2A_START + 122, to: P2A_START + 149, text: "站在巨人的肩膀上", highlight: true },
  { from: P2A_START + 154, to: P2A_START + 195, text: "再去理解他当年总结的规律" },
  { from: P2A_START + 198, to: P2A_START + 215, text: "就容易多了", highlight: true },
  // P2S34: Preserved S34 Study Dad
  { from: P2S34_START + 2, to: P2S34_START + 60, text: "每天写完作业花15分钟\n动手玩两个实验" },
  { from: P2S34_START + 64, to: P2S34_START + 104, text: "孩子对学习比以前有兴趣多了", highlight: true },
  // P3: NEW rework_act5_p3 (S36 clear 串并联 + S37 printed exam paper + S38 boy looking at Dad w/o "妈")
  { from: P3_START + 1, to: P3_START + 74, text: "怎么样，课本里那个串并联电路\n这回真懂了？" },
  { from: P3_START + 80, to: P3_START + 141, text: "嗯，这次孩子确实把这个搞懂了" },
  { from: P3_START + 144, to: P3_START + 162, text: "太好玩了！", highlight: true },
  { from: P3_START + 165, to: P3_START + 239, text: "明天我还要用DIY模式\n自己搭一个红绿灯电路！" },
  // P2B: Preserved S35 GRAND-FINALE LAST LINE CTA!
  { from: P2B_START + 4, to: P2B_START + 36, text: "别犹豫，进直播间来", highlight: true },
  { from: P2B_START + 39, to: P2B_START + 70, text: "带走这套NB实验室", highlight: true },
  { from: P2B_START + 73, to: P2B_START + 100, text: "让娃亲手试试！", highlight: true },
];

const RealProductStage: React.FC<{
  videoSrc: string;
  durationInFrames: number;
  label: string;
  accent?: string;
}> = ({ videoSrc, durationInFrames, label, accent = "#ff922b" }) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, durationInFrames], [1.0, 1.055], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 48%, #161d28 0%, #0b0e14 70%, #05070a 100%)",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill style={{ opacity: 0.25, filter: "blur(32px)", transform: "scale(1.35)" }}>
        <OffthreadVideo
          src={staticFile(videoSrc)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      <div
        style={{
          width: 1030,
          transform: `scale(${zoom})`,
          backgroundColor: "#0c0f15",
          borderRadius: 34,
          padding: 16,
          border: "2.5px solid rgba(255,255,255,0.18)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.88), 0 0 46px rgba(255,160,60,0.15)",
          zIndex: 2,
        }}
      >
        <div
          style={{
            width: "100%",
            aspectRatio: "1600 / 1112",
            borderRadius: 20,
            overflow: "hidden",
            backgroundColor: "#000",
          }}
        >
          <OffthreadVideo
            src={staticFile(videoSrc)}
            muted
            playbackRate={1}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>

      {/* Subtle Real-Product Experiment Tag */}
      <div
        style={{
          position: "absolute",
          bottom: 515,
          right: 48,
          zIndex: 6,
          padding: "8px 18px",
          borderRadius: 10,
          backgroundColor: "rgba(10, 14, 22, 0.72)",
          borderLeft: `4px solid ${accent}`,
        }}
      >
        <span
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: "#f8f9fa",
            letterSpacing: 1,
            textShadow: "0 2px 6px rgba(0,0,0,0.9)",
          }}
        >
          {label}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const Ep01Act5Pilot: React.FC<{ showWatermark?: boolean }> = ({
  showWatermark = true,
}) => {
  const frame = useCurrentFrame();
  const activeSub = SUBTITLES.find((s) => frame >= s.from && frame < s.to);

  const openFadeOpacity = interpolate(frame, [0, 8], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoOpacity =
    frame >= S29_START
      ? interpolate(frame, [S29_START, S29_START + 10], [0, 0.94], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const ctaStart = P3_START + 143;
  const ctaOpacity =
    frame >= ctaStart
      ? interpolate(frame, [ctaStart, ctaStart + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const ctaPulse =
    frame >= P2B_START
      ? 1 + 0.025 * Math.sin(((frame - P2B_START) / 10) * Math.PI)
      : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      {/* Part 1: S28-S30 Study Father & Son */}
      <Sequence from={P1_START} durationInFrames={P1_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act5_s25_p1_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* S29 Real NB Lab 3-Stage Curriculum Overlay */}
      <Sequence from={S29_START} durationInFrames={S29_1_DUR}>
        <RealProductStage
          videoSrc="product/s29_1_water_rocket_24fps.mp4"
          durationInFrames={S29_1_DUR}
          label="小学科学 · 制作水火箭"
        />
      </Sequence>
      <Sequence from={S29_START + S29_1_DUR} durationInFrames={S29_2_DUR}>
        <RealProductStage
          videoSrc="product/s29_2_convex_lens_24fps.mp4"
          durationInFrames={S29_2_DUR}
          label="初中物理 · 凸透镜成像"
        />
      </Sequence>
      <Sequence from={S29_START + S29_1_DUR + S29_2_DUR} durationInFrames={S29_3_DUR}>
        <RealProductStage
          videoSrc="product/s29_3_galvanic_cell_24fps.mp4"
          durationInFrames={S29_3_DUR}
          label="高中化学 · 锌铜原电池"
        />
      </Sequence>

      {/* Part 2A: NEW S31-S33 Complete Scientist Path Monologue ("就容易多了"!) + Boy Eureka Close-up */}
      <Sequence from={P2A_START} durationInFrames={P2A_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_s31_s33_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* S31-S33 Real NB Lab Scientist Path Overlays (0 credits, ZERO fake SFX!) */}
      <Sequence from={P2A_START} durationInFrames={S31_DUR}>
        <RealProductStage
          videoSrc="product/s31_measure_power_steps_24fps.mp4"
          durationInFrames={S31_DUR}
          label="实操步骤 · 测量电功率"
          accent="#ffe066"
        />
      </Sequence>
      <Sequence from={P2A_START + S31_DUR} durationInFrames={S32_1_DUR}>
        <RealProductStage
          videoSrc="product/s32_1_light_dispersion_24fps.mp4"
          durationInFrames={S32_1_DUR}
          label="光学现象 · 光的色散"
          accent="#ffe066"
        />
      </Sequence>
      <Sequence from={P2A_START + S31_DUR + S32_1_DUR} durationInFrames={S32_2_DUR}>
        <RealProductStage
          videoSrc="product/s32_2_power_data_24fps.mp4"
          durationInFrames={S32_2_DUR}
          label="实时数据 · 电流电压演进"
          accent="#ffe066"
        />
      </Sequence>
      <Sequence from={P2A_START + S31_DUR + S32_1_DUR + S32_2_DUR} durationInFrames={S33_1_DUR}>
        <RealProductStage
          videoSrc="product/s33_1_star_map_24fps.mp4"
          durationInFrames={S33_1_DUR}
          label="科学发展史 · 科学家星图"
          accent="#ffe066"
        />
      </Sequence>

      {/* Part 2-S34: Preserved Study Dad Watching Son */}
      <Sequence from={P2S34_START} durationInFrames={P2S34_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act5_s25_p2_24fps.mp4")}
          startFrom={P2S34_OFFSET}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Part 3: NEW S36-S38 Call-back Living Room Family (clear 串并联 + printed physics paper + no "妈") */}
      <Sequence from={P3_START} durationInFrames={P3_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_act5_p3_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Part 2B: Preserved S35 GRAND-FINALE LAST LINE CTA */}
      <Sequence from={P2B_START} durationInFrames={P2B_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act5_s25_p2_24fps.mp4")}
          startFrom={P2B_OFFSET}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Top-Left Subtle Official NB实验室 Logo Pill (S29 through S35) */}
      {logoOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 155,
            left: 44,
            zIndex: 8,
            opacity: logoOpacity,
            backgroundColor: "rgba(255, 255, 255, 0.90)",
            padding: "10px 20px",
            borderRadius: 16,
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Img
            src={staticFile("product/nb_logo_clean.png")}
            style={{ height: 54, width: "auto", display: "block" }}
          />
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

      {/* Subtle Live-Stream CTA Pill on S38 & S35 */}
      {ctaOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 188,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            zIndex: 8,
            opacity: ctaOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              transform: `scale(${ctaPulse})`,
              background: "linear-gradient(90deg, #ff7a00 0%, #ff9f1c 100%)",
              padding: "14px 38px",
              borderRadius: 999,
              border: "2px solid rgba(255,255,255,0.65)",
              boxShadow: "0 10px 28px rgba(255, 122, 0, 0.45)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: "#ffffff",
                letterSpacing: 2,
                textShadow: "0 2px 6px rgba(0,0,0,0.35)",
              }}
            >
              点击进入直播间 ▸
            </span>
          </div>
        </div>
      )}

      {/* Opening Fade-In from Black */}
      {openFadeOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0,0,0,${openFadeOpacity})`,
            zIndex: 9,
            pointerEvents: "none",
          }}
        />
      )}

      {showWatermark && <ComplianceWatermark />}
    </AbsoluteFill>
  );
};
