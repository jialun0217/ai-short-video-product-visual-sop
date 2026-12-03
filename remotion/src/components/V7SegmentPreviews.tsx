import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { OfficialLiveOverlay } from "./OfficialLiveOverlay";

// ============================================================================
// PREVIEW 1: Act 2 S13 Fast Doubao 2.0 Voice Hard-Cut (in exact S12 -> S13 -> S14 context)
// ============================================================================
const S12_TAIL_DUR = 68; // Last 2.83s of S12 ("接错线真会短路，操作不当，真的会爆炸！")
const S12_TAIL_START_IN_P3 = 241 - S12_TAIL_DUR; // 173 (right inside S12 real lab demo!)
const S13_FAST_START = S12_TAIL_DUR; // 68
const S13_FAST_DUR = 82; // 3.42s (~1/3 calmer than 2.83s, still 1.62s snappier than 5.04s!)
const S14_START = S13_FAST_START + S13_FAST_DUR; // 150
const S14_DUR = 100; // 4.17s preserved Feige safety commitment
export const PREVIEW_S13_TOTAL_FRAMES = S14_START + S14_DUR; // 250 frames (10.42s)

interface SubItem {
  from: number;
  to: number;
  text: string;
  highlight?: boolean;
}

const S13_PREVIEW_SUBS: SubItem[] = [
  { from: 0, to: 27, text: "接错线真会短路", highlight: true },
  { from: 31, to: 66, text: "操作不当，真的会爆炸！", highlight: true },
  {
    from: S13_FAST_START + 2,
    to: S13_FAST_START + 53,
    text: "只想让孩子看视频、不动手的家长",
  },
  {
    from: S13_FAST_START + 57,
    to: S13_FAST_START + 78,
    text: "不建议使用！",
    highlight: true,
  },
  {
    from: S14_START + 8,
    to: S14_START + 98,
    text: "我们马上在危险操作前\n加上更醒目的安全提示",
  },
];

const DemoTabletMini: React.FC<{ videoSrc: string; durationInFrames: number }> = ({
  videoSrc,
  durationInFrames,
}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, durationInFrames], [1.0, 1.06], {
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
      <div
        style={{
          width: 1030,
          transform: `scale(${zoom})`,
          backgroundColor: "#0c0d10",
          borderRadius: 34,
          padding: 16,
          border: "2.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.9), 0 0 50px rgba(255,140,40,0.18)",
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
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PreviewS13DoubaoFast: React.FC = () => {
  const frame = useCurrentFrame();
  const activeSub = S13_PREVIEW_SUBS.find((s) => frame >= s.from && frame < s.to);
  const isLiveBroadcast = frame >= S13_FAST_START;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      {/* S12 Tail Audio (Feige VO) */}
      <Sequence from={0} durationInFrames={S12_TAIL_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act2_s25_p3_comp_24fps.mp4")}
          startFrom={S12_TAIL_START_IN_P3}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>
      {/* S12 Tail Visual Cutaway */}
      <Sequence from={0} durationInFrames={42}>
        <DemoTabletMini videoSrc="product/s12_part1_thermite_24fps.mp4" durationInFrames={42} />
      </Sequence>
      <Sequence from={42} durationInFrames={26}>
        <DemoTabletMini videoSrc="product/s03_part1_co_boom_24fps.mp4" durationInFrames={26} />
      </Sequence>

      {/* NEW S13: Muted 2K composited engineer video (natural 1.12x) + Doubao 2.0 Calmer TTS hard-cut */}
      <Sequence from={S13_FAST_START} durationInFrames={S13_FAST_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_s13_comp_24fps.mp4")}
          startFrom={8}
          playbackRate={1.12}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <Audio src={staticFile("audio/s13_doubao_calm_24fps.wav")} volume={1} />
      </Sequence>

      {/* Preserved S14 Feige Safety Commitment */}
      <Sequence from={S14_START} durationInFrames={S14_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act2_s25_p4_comp_24fps.mp4")}
          startFrom={117}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {isLiveBroadcast && <OfficialLiveOverlay />}

      {/* Matching real 30% BGM slice so user auditions true final mix */}
      <Audio src={staticFile("audio/ep01_master_bgm_30pct.wav")} startFrom={1045} volume={1} />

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

      <div
        style={{
          position: "absolute",
          bottom: isLiveBroadcast ? 44 : 72,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 22,
          color: "rgba(255,255,255,0.72)",
          textShadow: "0 2px 6px rgba(0,0,0,0.92)",
          letterSpacing: 0.5,
          zIndex: 10,
        }}
      >
        非K12校外培训｜推广产品为内容平台｜视频仅针对家长及成人 · 该视频由AI生成
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// PREVIEW 2: Act 3 S20 Teacher + Compact Floating Micro-Experiment Tablet PIP
// ============================================================================
export const PREVIEW_S20_TOTAL_FRAMES = 145; // Exact 6.04s S20 clip

const S20_SUBS: SubItem[] = [
  { from: 3, to: 48, text: "操作步骤和教材完全同步" },
  { from: 53, to: 108, text: "还能做很多现实生活中做不了的实验", highlight: true },
  { from: 112, to: 145, text: "我先给班里孩子推荐一下" },
];

const PIP_START = 48; // 2.00s: right as teacher begins "还能做很多现实生活中做不了的实验"
const PIP_CLIP1_DUR = 43; // 1.79s: 3D Invisible Electric Field Lines
const PIP_CLIP2_DUR = 45; // 1.88s: 3D Microscopic Bacteria Laser Peel-Open
const PIP_TOTAL_DUR = PIP_CLIP1_DUR + PIP_CLIP2_DUR; // 88 frames (f48..f136 = 3.67s)

export const CompactMicroTabletPip: React.FC = () => {
  const localFrame = useCurrentFrame();

  const popIn = spring({
    frame: localFrame,
    fps: 24,
    config: { damping: 16, stiffness: 210, mass: 0.7 },
  });

  const fadeOut = interpolate(
    localFrame,
    [PIP_TOTAL_DUR - 10, PIP_TOTAL_DUR],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const scaleOut = interpolate(
    localFrame,
    [PIP_TOTAL_DUR - 10, PIP_TOTAL_DUR],
    [1, 0.92],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const scale = (0.82 + 0.18 * popIn) * scaleOut;
  const translateY = (1 - popIn) * 20;
  const opacity = Math.min(1, popIn * 1.4) * fadeOut;

  const isSecondClip = localFrame >= PIP_CLIP1_DUR;
  const tagText = isSecondClip ? "电化学 · 锌铜原电池微观" : "微观 · 3D电场线";

  return (
    <div
      style={{
        position: "absolute",
        bottom: 515, // Sits cleanly over chest (y ≈ 1081..1405): below collar (y=1040), cleanly above 2-line subtitle (y≈1445)
        left: "50%",
        transform: `translateX(-50%) translateY(${translateY}px) scale(${scale})`,
        opacity,
        zIndex: 7,
        pointerEvents: "none",
      }}
    >
      {/* Sleek Space-Gray Compact Floating iPad Frame (460x324px, ~7.2% screen area) */}
      <div
        style={{
          width: 460,
          padding: 9,
          borderRadius: 22,
          background: "linear-gradient(145deg, #2a2e36 0%, #14171c 55%, #0c0e12 100%)",
          border: "2px solid rgba(255, 255, 255, 0.28)",
          boxShadow:
            "0 18px 42px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(0,0,0,0.6), 0 0 24px rgba(100, 190, 255, 0.16)",
          position: "relative",
        }}
      >
        {/* Subtle horizontal tablet camera dot on right bezel */}
        <div
          style={{
            position: "absolute",
            right: 3,
            top: "50%",
            transform: "translateY(-50%)",
            width: 4,
            height: 4,
            borderRadius: "50%",
            backgroundColor: "rgba(180, 200, 225, 0.45)",
          }}
        />

        {/* Crisp Inner Screen (native 2360:1640 iPad aspect ratio) */}
        <div
          style={{
            width: "100%",
            aspectRatio: "2360 / 1640",
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: "#05070c",
            position: "relative",
          }}
        >
          <Sequence from={0} durationInFrames={PIP_CLIP1_DUR}>
            <OffthreadVideo
              src={staticFile("product/s20_pip_efield_24fps.mp4")}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Sequence>
          <Sequence from={PIP_CLIP1_DUR} durationInFrames={PIP_CLIP2_DUR}>
            <OffthreadVideo
              src={staticFile("product/s20_pip_electrochem_24fps.mp4")}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </Sequence>

          {/* Subtle glass specular sweep + tiny micro-label */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(125deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0) 38%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: 10,
              padding: "3px 10px",
              borderRadius: 999,
              backgroundColor: "rgba(8, 12, 20, 0.72)",
              border: "1px solid rgba(255, 228, 94, 0.45)",
              fontSize: 16,
              fontWeight: 800,
              color: "#ffe45e",
              letterSpacing: 0.6,
            }}
          >
            {tagText}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PreviewS20TeacherTabletPip: React.FC = () => {
  const frame = useCurrentFrame();
  const activeSub = S20_SUBS.find((s) => frame >= s.from && frame < s.to);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      <OffthreadVideo
        src={staticFile("shots/rework_s20_24fps.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />

      {/* Real 30% BGM slice matching S20's position in Act 3 */}
      <Audio src={staticFile("audio/ep01_master_bgm_30pct.wav")} startFrom={2152} volume={1} />

      {/* Top Yellow Narrative Banner 2 (identical to Ep01Act3Pilot) */}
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
          越来越多家长发现了这个宝藏虚拟实验室
        </span>
      </div>

      {/* Compact Floating Micro-Experiment Tablet PIP over chest, above subtitles */}
      <Sequence from={PIP_START} durationInFrames={PIP_TOTAL_DUR}>
        <CompactMicroTabletPip />
      </Sequence>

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

      <div
        style={{
          position: "absolute",
          bottom: 72,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 22,
          color: "rgba(255,255,255,0.72)",
          textShadow: "0 2px 6px rgba(0,0,0,0.92)",
          letterSpacing: 0.5,
          zIndex: 10,
        }}
      >
        非K12校外培训｜推广产品为内容平台｜视频仅针对家长及成人 · 该视频由AI生成
      </div>
    </AbsoluteFill>
  );
};
