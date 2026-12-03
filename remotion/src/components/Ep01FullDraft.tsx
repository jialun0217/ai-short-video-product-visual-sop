import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { ComplianceWatermark } from "./ComplianceWatermark";
import { EP01_ACT1_TOTAL_FRAMES, Ep01Act1Pilot } from "./Ep01Act1Pilot";
import { EP01_ACT2_TOTAL_FRAMES, Ep01Act2Pilot } from "./Ep01Act2Pilot";
import { EP01_ACT3_TOTAL_FRAMES, Ep01Act3Pilot } from "./Ep01Act3Pilot";
import { EP01_ACT4_TOTAL_FRAMES, Ep01Act4Pilot } from "./Ep01Act4Pilot";
import { EP01_ACT5_TOTAL_FRAMES, Ep01Act5Pilot } from "./Ep01Act5Pilot";

export const EP01_FULL_FPS = 24;
export const EP01_FULL_WIDTH = 1080;
export const EP01_FULL_HEIGHT = 1920;

// Clean cinematic breath cuts between major story acts
const ACT1_START = 0;
const GAP_1_2 = 6; // 0.25s crisp black transition from Act 1 rant into Act 2 office
const ACT2_START = ACT1_START + EP01_ACT1_TOTAL_FRAMES + GAP_1_2; // 512
const ACT3_START = ACT2_START + EP01_ACT2_TOTAL_FRAMES; // 1332 (organic breathing gaps built into shots)
const ACT4_START = ACT3_START + EP01_ACT3_TOTAL_FRAMES; // 2562
const GAP_4_5 = 4; // 0.17s black hold between Act 4 fade-out and Act 5 fade-in
const ACT5_START = ACT4_START + EP01_ACT4_TOTAL_FRAMES + GAP_4_5; // 3120

export const EP01_FULL_TOTAL_FRAMES = ACT5_START + EP01_ACT5_TOTAL_FRAMES; // 3987 frames (166.13s / 2m46s @ 24fps)

export const Ep01FullDraft: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      <Sequence from={ACT1_START} durationInFrames={EP01_ACT1_TOTAL_FRAMES}>
        <Ep01Act1Pilot showWatermark={false} />
      </Sequence>

      <Sequence from={ACT2_START} durationInFrames={EP01_ACT2_TOTAL_FRAMES}>
        <Ep01Act2Pilot showWatermark={false} />
      </Sequence>

      <Sequence from={ACT3_START} durationInFrames={EP01_ACT3_TOTAL_FRAMES}>
        <Ep01Act3Pilot showWatermark={false} />
      </Sequence>

      <Sequence from={ACT4_START} durationInFrames={EP01_ACT4_TOTAL_FRAMES}>
        <Ep01Act4Pilot showWatermark={false} />
      </Sequence>

      <Sequence from={ACT5_START} durationInFrames={EP01_ACT5_TOTAL_FRAMES}>
        <Ep01Act5Pilot showWatermark={false} />
      </Sequence>

      {/* Global Two-Corner Compliance Watermark (rendered once across entire timeline, zero double-stacking) */}
      <ComplianceWatermark />

      {/* 3-Movement Instrumental BGM Bed (pre-calibrated strictly to 30% of active dialogue loudness, ducked on S03 built-in explosion) */}
      <Audio src={staticFile("audio/ep01_master_bgm_30pct.wav")} volume={1} />
    </AbsoluteFill>
  );
};
