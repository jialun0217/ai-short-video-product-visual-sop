import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";

export const S11_PREVIEW_WIDTH = 1080;
export const S11_PREVIEW_HEIGHT = 1920;

const S11BaseVideo: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#090b0f" }}>
    {/* Gentle 1.13x scale anchored at 82% 24%: hides both top-left half-watermark AND bottom empty tripod cleanly while keeping 100% of Feige + C03's tablet & hands */}
    <OffthreadVideo
      src={staticFile("shots/ep01_act2_s25_p3_comp_24fps.mp4")}
      startFrom={80}
      muted
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: "scale(1.13)",
        transformOrigin: "82% 24%",
      }}
    />
  </AbsoluteFill>
);

const SharedSubtitleAndBadge: React.FC<{ badgeTop: number }> = ({ badgeTop }) => (
  <>
    {/* Identity Badge */}
    <div
      style={{
        position: "absolute",
        top: badgeTop,
        left: 44,
        zIndex: 7,
        display: "flex",
        alignItems: "center",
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

    {/* Centered Short-Drama Subtitle */}
    <div
      style={{
        position: "absolute",
        bottom: 345,
        left: 48,
        right: 48,
        textAlign: "center",
        zIndex: 8,
      }}
    >
      <span
        style={{
          display: "inline-block",
          fontSize: 48,
          fontWeight: 900,
          color: "#ffffff",
          lineHeight: 1.32,
          padding: "6px 18px",
          textShadow:
            "0 4px 14px rgba(0,0,0,0.96), 3px 3px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000",
        }}
      >
        NB实验室里真的没有一个假动画
      </span>
    </div>
  </>
);

/** Option A: Short-Video Official Live-Room UI (Douyin/WeChat Live style, 0 fake stats) */
export const S11PreviewLiveUI: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      <S11BaseVideo />

      {/* Top Subtle Gradient Scrim */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 240,
          background: "linear-gradient(180deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0) 100%)",
          zIndex: 4,
        }}
      />

      {/* Live Room Top-Left Host Pill */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 40,
          zIndex: 8,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 22px 10px 12px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 18, 25, 0.68)",
          border: "1px solid rgba(255,255,255,0.22)",
        }}
      >
        {/* Circular white avatar with NB logo */}
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            padding: 6,
            border: "2px solid #ff7a00",
          }}
        >
          <Img
            src={staticFile("product/nb_flask_icon.png")}
            style={{ width: 42, height: 42, objectFit: "contain" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ color: "#ffffff", fontSize: 28, fontWeight: 800 }}>
              NB实验室官方
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                backgroundColor: "#ff2e4d",
                color: "#fff",
                fontSize: 20,
                fontWeight: 800,
                padding: "3px 12px",
                borderRadius: 999,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#fff",
                }}
              />
              直播中
            </span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 21, fontWeight: 500 }}>
            研发团队实况说明
          </span>
        </div>
      </div>

      {/* Top-Right Minimal Live Controls */}
      <div
        style={{
          position: "absolute",
          top: 124,
          right: 40,
          zIndex: 8,
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 18, 25, 0.56)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "rgba(255,255,255,0.9)",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          LIVE · 实拍
        </div>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: "rgba(15, 18, 25, 0.56)",
            border: "1px solid rgba(255,255,255,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "rgba(255,255,255,0.85)",
            fontSize: 26,
            fontWeight: 400,
          }}
        >
          ×
        </div>
      </div>

      {/* Bottom Live-Room Dark Dock (100% covers bottom 220px where empty tripod sat!) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 310,
          background:
            "linear-gradient(180deg, rgba(10,12,16,0) 0%, rgba(10,12,16,0.92) 32%, rgba(10,12,16,1) 42%, rgba(10,12,16,1) 100%)",
          zIndex: 6,
        }}
      />

      {/* Live Room Bottom Interaction Bar (clean decorative live HUD) */}
      <div
        style={{
          position: "absolute",
          bottom: 112,
          left: 40,
          right: 40,
          zIndex: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 68,
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.18)",
            display: "flex",
            alignItems: "center",
            padding: "0 28px",
            color: "rgba(255,255,255,0.62)",
            fontSize: 26,
          }}
        >
          说点什么...
        </div>
        {/* Clean circular live action icons */}
        {[
          { label: "💬", bg: "rgba(255,255,255,0.12)" },
          { label: "↗", bg: "rgba(255,255,255,0.12)" },
          { label: "♥", bg: "linear-gradient(135deg, #ff3b5c 0%, #ff7a00 100%)" },
        ].map((btn, i) => (
          <div
            key={i}
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              background: btn.bg,
              border: "1px solid rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            {btn.label}
          </div>
        ))}
      </div>

      <SharedSubtitleAndBadge badgeTop={216} />

      {/* Bottom Compliance Footer */}
      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 22,
          color: "rgba(255,255,255,0.68)",
          letterSpacing: 0.5,
          zIndex: 10,
        }}
      >
        非K12校外培训｜推广产品为内容平台｜视频仅针对家长及成人 · 该视频由AI生成
      </div>
    </AbsoluteFill>
  );
};

/** Option B: Minimal Camera / Live-Stream Viewfinder HUD (authentic documentary feel) */
export const S11PreviewCameraUI: React.FC = () => {
  const cornerStyle: React.CSSProperties = {
    position: "absolute",
    width: 44,
    height: 44,
    zIndex: 7,
  };
  const borderSpec = "4px solid rgba(255, 255, 255, 0.78)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      }}
    >
      <S11BaseVideo />

      {/* Top Subtle Scrim */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 220,
          background: "linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0) 100%)",
          zIndex: 4,
        }}
      />

      {/* 4 Viewfinder Corner Brackets */}
      <div style={{ ...cornerStyle, top: 96, left: 42, borderTop: borderSpec, borderLeft: borderSpec }} />
      <div style={{ ...cornerStyle, top: 96, right: 42, borderTop: borderSpec, borderRight: borderSpec }} />
      <div style={{ ...cornerStyle, bottom: 236, left: 42, borderBottom: borderSpec, borderLeft: borderSpec }} />
      <div style={{ ...cornerStyle, bottom: 236, right: 42, borderBottom: borderSpec, borderRight: borderSpec }} />

      {/* Top-Left REC LIVE Indicator */}
      <div
        style={{
          position: "absolute",
          top: 118,
          left: 72,
          zIndex: 8,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: "50%",
            backgroundColor: "#ff2e3b",
            boxShadow: "0 0 12px rgba(255, 46, 59, 0.9)",
          }}
        />
        <span
          style={{
            color: "#ffffff",
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 2,
            textShadow: "0 2px 8px rgba(0,0,0,0.8)",
          }}
        >
          LIVE · 00:08
        </span>
      </div>

      {/* Top-Right Camera Spec */}
      <div
        style={{
          position: "absolute",
          top: 120,
          right: 72,
          zIndex: 8,
          display: "flex",
          alignItems: "center",
          gap: 14,
          color: "rgba(255,255,255,0.86)",
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 1.5,
          textShadow: "0 2px 8px rgba(0,0,0,0.8)",
        }}
      >
        <span>HD · 24FPS</span>
        <div
          style={{
            width: 40,
            height: 20,
            borderRadius: 4,
            border: "2px solid rgba(255,255,255,0.85)",
            padding: 2,
            display: "flex",
          }}
        >
          <div style={{ width: "80%", height: "100%", backgroundColor: "#4ade80", borderRadius: 2 }} />
        </div>
      </div>

      {/* Bottom Camera Console Matte Bar (100% covers bottom 220px where empty tripod sat!) */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 222,
          backgroundColor: "rgba(10, 12, 16, 0.96)",
          borderTop: "1.5px solid rgba(255,255,255,0.14)",
          zIndex: 6,
        }}
      />

      {/* Camera Console Row (audio waveform + live stream record icon + lens status) */}
      <div
        style={{
          position: "absolute",
          bottom: 108,
          left: 56,
          right: 56,
          zIndex: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Left Audio Meter */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "rgba(255,255,255,0.65)", fontSize: 22, fontWeight: 700 }}>MIC</span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 28 }}>
            {[10, 18, 26, 20, 14, 24, 16, 10].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 6,
                  height: h,
                  borderRadius: 3,
                  backgroundColor: i >= 5 ? "#ffe066" : "#4ade80",
                }}
              />
            ))}
          </div>
        </div>

        {/* Center Live Stop Button */}
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            border: "4px solid rgba(255,255,255,0.88)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: "#ff2e3b",
            }}
          />
        </div>

        {/* Right Broadcast Status */}
        <div style={{ textAlign: "right" }}>
          <span
            style={{
              color: "rgba(255,255,255,0.82)",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            官方直播推流中
          </span>
        </div>
      </div>

      <SharedSubtitleAndBadge badgeTop={196} />

      {/* Bottom Compliance Footer */}
      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 22,
          color: "rgba(255,255,255,0.68)",
          letterSpacing: 0.5,
          zIndex: 10,
        }}
      >
        非K12校外培训｜推广产品为内容平台｜视频仅针对家长及成人 · 该视频由AI生成
      </div>
    </AbsoluteFill>
  );
};
