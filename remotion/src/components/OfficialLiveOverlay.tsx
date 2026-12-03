import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";

/**
 * Approved Option A: Official Short-Video Live-Room Dynamic UI Overlay
 * - 0 fake viewer numbers (100% platform ad-compliance safe)
 * - Pulsing red live dot + subtle glowing heart micro-pulse
 * - Bottom dark-glass live dock completely absorbs the bottom 195px strip (hiding S11's bottom empty tripod at 0 credits!)
 */
export const OfficialLiveOverlay: React.FC<{
  showBottomDock?: boolean;
}> = ({ showBottomDock = true }) => {
  const frame = useCurrentFrame();
  // Smooth 1.2s breathing pulse on the red LIVE dot
  const dotOpacity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin((frame / 14) * Math.PI));
  // Subtle gentle heartbeat on the bottom-right heart button every ~1.5s
  const heartScale = 1 + 0.055 * Math.max(0, Math.sin((frame / 18) * Math.PI));
  // Gentle fade-in over first 6 frames when entering live broadcast
  const enterOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: enterOpacity,
        zIndex: 6,
      }}
    >
      {/* Top Subtle Gradient Scrim */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 240,
          background: "linear-gradient(180deg, rgba(0,0,0,0.56) 0%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Top-Left Live Host Pill */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 40,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 22px 10px 12px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 18, 25, 0.70)",
          border: "1px solid rgba(255,255,255,0.22)",
        }}
      >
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
                  opacity: dotOpacity,
                }}
              />
              直播中
            </span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.82)", fontSize: 21, fontWeight: 500 }}>
            研发团队实况说明
          </span>
        </div>
      </div>

      {/* Top-Right Minimal Live Indicator */}
      <div
        style={{
          position: "absolute",
          top: 124,
          right: 40,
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
            color: "rgba(255,255,255,0.92)",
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
          }}
        >
          ×
        </div>
      </div>

      {/* Bottom Dark-Glass Live-Room Dock (completely covers bottom 200px strip where S11's empty tripod sat) */}
      {showBottomDock && (
        <>
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 310,
              background:
                "linear-gradient(180deg, rgba(10,12,16,0) 0%, rgba(10,12,16,0.92) 32%, rgba(10,12,16,1) 42%, rgba(10,12,16,1) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 184,
              left: 40,
              right: 40,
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
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 28,
              }}
            >
              💬
            </div>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 28,
              }}
            >
              ↗
            </div>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #ff3b5c 0%, #ff7a00 100%)",
                border: "1px solid rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 30,
                transform: `scale(${heartScale})`,
              }}
            >
              ♥
            </div>
          </div>
        </>
      )}
    </div>
  );
};
