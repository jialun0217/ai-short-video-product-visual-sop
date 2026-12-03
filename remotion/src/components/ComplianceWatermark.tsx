import React from "react";

/**
 * Platform Compliance Watermark (1080x1920)
 * Strictly matched 1:1 to user reference image:
 * - Top-Right: "本视频部分内容由AI生成"
 * - Bottom-Right (3 lines, right-aligned):
 *     非K12校外培训
 *     推广产品为内容平台
 *     视频仅针对家长及成人
 */
export const ComplianceWatermark: React.FC = () => {
  const sharedTextStyle: React.CSSProperties = {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    fontWeight: 800,
    color: "rgba(222, 224, 228, 0.88)",
    WebkitTextStroke: "3.2px rgba(18, 18, 22, 0.88)",
    paintOrder: "stroke fill",
    textShadow: "0 1px 4px rgba(0, 0, 0, 0.65)",
    letterSpacing: 0.5,
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      {/* Top-Right Single-Line AI Disclosure */}
      <div
        style={{
          ...sharedTextStyle,
          position: "absolute",
          top: 38,
          right: 38,
          fontSize: 28,
          lineHeight: 1.2,
          textAlign: "right",
        }}
      >
        本视频部分内容由AI生成
      </div>

      {/* Bottom-Right 3-Line Right-Aligned Compliance Notice */}
      <div
        style={{
          ...sharedTextStyle,
          position: "absolute",
          bottom: 56,
          right: 48,
          fontSize: 27,
          lineHeight: 1.38,
          textAlign: "right",
          whiteSpace: "pre-line",
        }}
      >
        {"非K12校外培训\n推广产品为内容平台\n视频仅针对家长及成人"}
      </div>
    </div>
  );
};
