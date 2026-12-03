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
import { OfficialLiveOverlay } from "./OfficialLiveOverlay";

export const EP01_ACT2_FPS = 24;
export const EP01_ACT2_WIDTH = 1080;
export const EP01_ACT2_HEIGHT = 1920;

// Exact 1:1 native 24fps CFR timeline for Flagship Seedance 2.5 (480P) Reworked Act 2 (S07-S14)
const P1_START = 0;
const P1_DUR = 241; // 10.04s: S07-S08 office + S09 natural urgent report w/ indoor dark tablet
const P2_START = P1_START + P1_DUR; // 241
const P2_DUR = 121; // 5.04s: S10 thick-black-glasses Feige calm response
const P3_START = P2_START + P2_DUR; // 362
const P3_DUR = 241; // 10.04s: S11 live apology (0-credit 1.13x crop + Option A Live UI hides empty tripod 100%) + S12 real NB Lab cutaway
const S12_LOCAL_CUT = 169; // 7.04s: exact pause right before "接错线真会短路"
const S12_START = P3_START + S12_LOCAL_CUT; // 531
const S12A_DUR = 46; // 1.92s Thermite sparks (50f source -> 0 freeze)
const S12B_DUR = P3_DUR - S12_LOCAL_CUT - S12A_DUR; // 26f = 1.08s CO tube shatter
// S13 cleanly removed per director cut -> S12 real lab cutaway bridges directly back into Feige's S14 live safety commitment!
const P5_S14_START = P3_START + P3_DUR; // 603
const P5_S14_OFFSET = 117; // Preserved flawless S14 from ep01_act2_s25_p4_comp_24fps.mp4 (0 tripod, 100% PNG-B)
const P5_S14_DUR = 217 - P5_S14_OFFSET; // 100f = 4.17s
export const EP01_ACT2_TOTAL_FRAMES = P5_S14_START + P5_S14_DUR; // 703 frames (29.29s @ 24fps)

interface SubItem {
  from: number;
  to: number;
  text: string;
  highlight?: boolean;
}

// Calibrated strictly to measured 20ms speech bursts
const SUBTITLES: SubItem[] = [
  // P1: S09
  { from: 59, to: 86, text: "飞哥，出事了！", highlight: true },
  { from: 95, to: 168, text: "有家长吐槽咱家NB实验室\n老烧电路、炸烧杯" },
  { from: 170, to: 194, text: "视频上热门了" },
  { from: 201, to: 235, text: "评论区都在质疑咱们产品！" },
  // P2: S10
  { from: P2_START + 16, to: P2_START + 28, text: "别慌" },
  { from: P2_START + 36, to: P2_START + 60, text: "先发正式说明" },
  { from: P2_START + 62, to: P2_START + 115, text: "马上架手机开直播\n跟各位家长说清楚" },
  // P3: S11 + S12 VO
  { from: P3_START + 6, to: P3_START + 56, text: "非常抱歉，吓到这位家长和孩子" },
  { from: P3_START + 65, to: P3_START + 112, text: "NB实验室里真的没有一个假动画" },
  { from: P3_START + 119, to: P3_START + 165, text: "全按真实底层公式实时演算" },
  { from: P3_START + 171, to: P3_START + 200, text: "接错线真会短路", highlight: true },
  { from: P3_START + 204, to: P3_START + 239, text: "操作不当，真的会爆炸！", highlight: true },
  // P5_S14: Preserved Feige Safety Commitment (direct bridge from S12 cutaway)
  { from: P5_S14_START + 8, to: P5_S14_START + 98, text: "我们马上在危险操作前\n加上更醒目的安全提示" },
];

const RealDemoTablet: React.FC<{ videoSrc: string; durationInFrames: number }> = ({
  videoSrc,
  durationInFrames,
}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, durationInFrames], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 48%, #1d1a18 0%, #090a0d 70%, #040405 100%)",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill style={{ opacity: 0.28, filter: "blur(32px)", transform: "scale(1.35)" }}>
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
          backgroundColor: "#0c0d10",
          borderRadius: 34,
          padding: 16,
          border: "2.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.9), 0 0 50px rgba(255,140,40,0.18)",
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
            volume={0.28}
            playbackRate={1}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Ep01Act2Pilot: React.FC<{ showWatermark?: boolean }> = ({
  showWatermark = true,
}) => {
  const frame = useCurrentFrame();
  const activeSub = SUBTITLES.find((s) => frame >= s.from && frame < s.to);

  // Live broadcast UI wraps S11 & S14 (skipped during S12 full-screen real lab demo)
  const isLiveBroadcast =
    (frame >= P3_START && frame < S12_START) || frame >= P5_S14_START;

  const showRoleBadge = frame >= P2_START && frame < S12_START;
  const roleBadgeTop = frame >= P3_START ? 216 : 230;
  const showEngineTag = frame >= S12_START && frame < P5_S14_START;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      {/* Part 1: S07-S08 office + S09 natural urgent report */}
      <Sequence from={P1_START} durationInFrames={P1_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act2_s25_p1_office_report_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Part 2: S10 thick-black-glasses Feige calm response */}
      <Sequence from={P2_START} durationInFrames={P2_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act2_s25_p2_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Part 3: S11 live apology (0-credit 1.13x top-right-balanced scale pushes empty tripod below Live Dock!) + S12 VO */}
      <Sequence from={P3_START} durationInFrames={P3_DUR}>
        <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#090b0f" }}>
          <OffthreadVideo
            src={staticFile("shots/ep01_act2_s25_p3_comp_24fps.mp4")}
            playbackRate={1}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: "scale(1.13)",
              transformOrigin: "82% 24%",
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* S12 Real NB Lab Visual Cutaway (0 credits, ZERO fake SFX — Feige's native VO plays underneath) */}
      <Sequence from={S12_START} durationInFrames={S12A_DUR}>
        <RealDemoTablet
          videoSrc="product/s12_part1_thermite_24fps.mp4"
          durationInFrames={S12A_DUR}
        />
      </Sequence>
      <Sequence from={S12_START + S12A_DUR} durationInFrames={S12B_DUR}>
        <RealDemoTablet
          videoSrc="product/s03_part1_co_boom_24fps.mp4"
          durationInFrames={S12B_DUR}
        />
      </Sequence>

      {/* Part 5 (S14): Preserved Feige Safety Commitment (100/100 PNG-B composited, 0 tripod) */}
      <Sequence from={P5_S14_START} durationInFrames={P5_S14_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act2_s25_p4_comp_24fps.mp4")}
          startFrom={P5_S14_OFFSET}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Approved Option A: Official Live-Room Dynamic UI Overlay across S11, S13, S14 */}
      {isLiveBroadcast && <OfficialLiveOverlay />}

      {/* Minimal Identity Tag: 研发负责人 · 飞哥 */}
      {showRoleBadge && (
        <div
          style={{
            position: "absolute",
            top: roleBadgeTop,
            left: 44,
            zIndex: 7,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 22px",
            borderRadius: 10,
            backgroundColor: "rgba(12, 18, 28, 0.74)",
            borderLeft: "5px solid #ffd84d",
          }}
        >
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: 1.5,
            }}
          >
            研发负责人 · 飞哥
          </span>
        </div>
      )}

      {/* S12 Yellow Engine Annotation */}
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
