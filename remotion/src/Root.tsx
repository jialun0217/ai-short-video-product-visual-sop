import React from "react";
import { Composition } from "remotion";
import {
  EP01_ACT1_FPS,
  EP01_ACT1_HEIGHT,
  EP01_ACT1_TOTAL_FRAMES,
  EP01_ACT1_WIDTH,
  Ep01Act1Pilot,
} from "./components/Ep01Act1Pilot";
import {
  EP01_ACT2_FPS,
  EP01_ACT2_HEIGHT,
  EP01_ACT2_TOTAL_FRAMES,
  EP01_ACT2_WIDTH,
  Ep01Act2Pilot,
} from "./components/Ep01Act2Pilot";
import {
  EP01_ACT3_FPS,
  EP01_ACT3_HEIGHT,
  EP01_ACT3_TOTAL_FRAMES,
  EP01_ACT3_WIDTH,
  Ep01Act3Pilot,
} from "./components/Ep01Act3Pilot";
import {
  EP01_ACT4_FPS,
  EP01_ACT4_HEIGHT,
  EP01_ACT4_TOTAL_FRAMES,
  EP01_ACT4_WIDTH,
  Ep01Act4Pilot,
} from "./components/Ep01Act4Pilot";
import {
  EP01_ACT5_FPS,
  EP01_ACT5_HEIGHT,
  EP01_ACT5_TOTAL_FRAMES,
  EP01_ACT5_WIDTH,
  Ep01Act5Pilot,
} from "./components/Ep01Act5Pilot";
import {
  EP01_FULL_FPS,
  EP01_FULL_HEIGHT,
  EP01_FULL_TOTAL_FRAMES,
  EP01_FULL_WIDTH,
  Ep01FullDraft,
} from "./components/Ep01FullDraft";
import {
  S11_PREVIEW_HEIGHT,
  S11_PREVIEW_WIDTH,
  S11PreviewCameraUI,
  S11PreviewLiveUI,
} from "./components/S11UiPreview";
import {
  PREVIEW_S13_TOTAL_FRAMES,
  PREVIEW_S20_TOTAL_FRAMES,
  PreviewS13DoubaoFast,
  PreviewS20TeacherTabletPip,
} from "./components/V7SegmentPreviews";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01Act1Pilot1080p24"
        component={Ep01Act1Pilot}
        durationInFrames={EP01_ACT1_TOTAL_FRAMES}
        fps={EP01_ACT1_FPS}
        width={EP01_ACT1_WIDTH}
        height={EP01_ACT1_HEIGHT}
      />
      <Composition
        id="Ep01Act2S25Draft"
        component={Ep01Act2Pilot}
        durationInFrames={EP01_ACT2_TOTAL_FRAMES}
        fps={EP01_ACT2_FPS}
        width={EP01_ACT2_WIDTH}
        height={EP01_ACT2_HEIGHT}
      />
      <Composition
        id="Ep01Act3S25Draft"
        component={Ep01Act3Pilot}
        durationInFrames={EP01_ACT3_TOTAL_FRAMES}
        fps={EP01_ACT3_FPS}
        width={EP01_ACT3_WIDTH}
        height={EP01_ACT3_HEIGHT}
      />
      <Composition
        id="Ep01Act4S25Draft"
        component={Ep01Act4Pilot}
        durationInFrames={EP01_ACT4_TOTAL_FRAMES}
        fps={EP01_ACT4_FPS}
        width={EP01_ACT4_WIDTH}
        height={EP01_ACT4_HEIGHT}
      />
      <Composition
        id="Ep01Act5S25Draft"
        component={Ep01Act5Pilot}
        durationInFrames={EP01_ACT5_TOTAL_FRAMES}
        fps={EP01_ACT5_FPS}
        width={EP01_ACT5_WIDTH}
        height={EP01_ACT5_HEIGHT}
      />
      <Composition
        id="Ep01Full5Acts480pDraft"
        component={Ep01FullDraft}
        durationInFrames={EP01_FULL_TOTAL_FRAMES}
        fps={EP01_FULL_FPS}
        width={EP01_FULL_WIDTH}
        height={EP01_FULL_HEIGHT}
      />
      <Composition
        id="S11PreviewLiveUI"
        component={S11PreviewLiveUI}
        durationInFrames={1}
        fps={24}
        width={S11_PREVIEW_WIDTH}
        height={S11_PREVIEW_HEIGHT}
      />
      <Composition
        id="S11PreviewCameraUI"
        component={S11PreviewCameraUI}
        durationInFrames={1}
        fps={24}
        width={S11_PREVIEW_WIDTH}
        height={S11_PREVIEW_HEIGHT}
      />
      <Composition
        id="PreviewS13DoubaoFast"
        component={PreviewS13DoubaoFast}
        durationInFrames={PREVIEW_S13_TOTAL_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="PreviewS20TeacherTabletPip"
        component={PreviewS20TeacherTabletPip}
        durationInFrames={PREVIEW_S20_TOTAL_FRAMES}
        fps={24}
        width={1080}
        height={1920}
      />
    </>
  );
};
