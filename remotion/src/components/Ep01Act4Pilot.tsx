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

export const EP01_ACT4_FPS = 24;
export const EP01_ACT4_WIDTH = 1080;
export const EP01_ACT4_HEIGHT = 1920;

// Exact 1:1 native 24fps CFR timeline for Flagship Seedance 2.5 (480P) Reworked Act 4 (S24-S27)
const P1A_START = 0;
const P1A_DUR = 121; // 5.04s: NEW rework_s24_24fps.mp4 ("后台全炸锅了" crystal-clear enunciation!)
const P1B_START = P1A_START + P1A_DUR; // 121
const P1B_OFFSET = 120; // Preserved joyful S25 close-up from ep01_act4_s25_p1_24fps.mp4
const P1B_DUR = 265 - P1B_OFFSET; // 145f = 6.04s
const P2_START = P1B_START + P1B_DUR; // 266
const P2_DUR = 289; // 12.04s: Preserved S26-S27 thick-glasses Feige elevation & rally
export const EP01_ACT4_TOTAL_FRAMES = P2_START + P2_DUR; // 555 frames (23.13s @ 24fps)

interface SubItem {
  from: number;
  to: number;
  text: string;
  highlight?: boolean;
}

// Calibrated strictly to measured 20ms speech bursts
const SUBTITLES: SubItem[] = [
  // P1A: NEW rework_s24
  { from: 5, to: 36, text: "飞哥，咱上热搜了" },
  { from: 39, to: 60, text: "后台全炸锅了！", highlight: true },
  { from: 66, to: 121, text: "不是来退的\n是几万名家长都在反馈！", highlight: true },
  // P1B: Preserved S25
  { from: P1B_START + 5, to: P1B_START + 55, text: "说孩子在里面亲手试过错、做过实验" },
  { from: P1B_START + 60, to: P1B_START + 93, text: "以前不明白的抽象原理" },
  { from: P1B_START + 95, to: P1B_START + 139, text: "动手做一遍，理解起来容易多了！", highlight: true },
  // P2: Preserved S26 + S27
  { from: P2_START + 3, to: P2_START + 54, text: "是啊，老师和家长心里都有一杆秤" },
  { from: P2_START + 63, to: P2_START + 103, text: "科学从来不是靠死记硬背背出来的" },
  { from: P2_START + 108, to: P2_START + 153, text: "靠孩子亲手去试、去观察，去领悟", highlight: true },
  { from: P2_START + 159, to: P2_START + 197, text: "去通知技术和教研，全员加速" },
  { from: P2_START + 201, to: P2_START + 257, text: "同步实验一个步骤不能漏\n实验引擎精益求精" },
  { from: P2_START + 261, to: P2_START + 286, text: "绝不辜负家长这份信任！", highlight: true },
];

export const Ep01Act4Pilot: React.FC<{ showWatermark?: boolean }> = ({
  showWatermark = true,
}) => {
  const frame = useCurrentFrame();
  const activeSub = SUBTITLES.find((s) => frame >= s.from && frame < s.to);

  const showRoleBadge = frame >= P2_START + 4 && frame < P2_START + 105;

  const endFadeOpacity = interpolate(
    frame,
    [EP01_ACT4_TOTAL_FRAMES - 10, EP01_ACT4_TOTAL_FRAMES],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      {/* Part 1A: NEW S24 crisp "后台全炸锅了" */}
      <Sequence from={P1A_START} durationInFrames={P1A_DUR}>
        <OffthreadVideo
          src={staticFile("shots/rework_s24_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Part 1B: Preserved S25 joyful close-up */}
      <Sequence from={P1B_START} durationInFrames={P1B_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act4_s25_p1_24fps.mp4")}
          startFrom={P1B_OFFSET}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Part 2: Preserved S26 + S27 Feige */}
      <Sequence from={P2_START} durationInFrames={P2_DUR}>
        <OffthreadVideo
          src={staticFile("shots/ep01_act4_s25_p2_24fps.mp4")}
          playbackRate={1}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>

      {/* Role Tag on S26 */}
      {showRoleBadge && (
        <div
          style={{
            position: "absolute",
            top: 230,
            left: 48,
            zIndex: 7,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 22px",
            borderRadius: 10,
            backgroundColor: "rgba(12, 18, 28, 0.72)",
            borderLeft: "5px solid #ffd84d",
          }}
        >
          <span
            style={{
              fontSize: 32,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: 1.5,
            }}
          >
            研发负责人 · 飞哥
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

      {/* Act 4 Closing Fade-to-Black */}
      {endFadeOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(0,0,0,${endFadeOpacity})`,
            zIndex: 9,
            pointerEvents: "none",
          }}
        />
      )}

      {showWatermark && <ComplianceWatermark />}
    </AbsoluteFill>
  );
};
