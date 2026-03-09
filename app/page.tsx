/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";

const FG_SWATCHES = [
  { name: "black", color: "#000000" },
  { name: "white", color: "#ffffff" },
  { name: "deep-red", color: "#a32929" },
  { name: "forest-green", color: "#2d6a4f" },
  { name: "electric-blue", color: "#2563eb" },
  { name: "warm-amber", color: "#d97706" },
  { name: "dusty-rose", color: "#b5637c" },
];

type BgMode = "transparent" | "white" | "black" | "custom";

export default function Home() {
  const [input, setInput] = useState("");
  const [debouncedInput, setDebouncedInput] = useState("");
  const [fgColor, setFgColor] = useState("#000000");
  const [customFg, setCustomFg] = useState("#6366f1");
  const [bgMode, setBgMode] = useState<BgMode>("white");
  const [customBg, setCustomBg] = useState("#ffffff");
  const [exportBg, setExportBg] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [qrOpacity, setQrOpacity] = useState(1);
  const [downloading, setDownloading] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);
  const hiddenCanvasContainerRef = useRef<HTMLDivElement>(null);

  // Debounce input -> QR
  useEffect(() => {
    setQrOpacity(0);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedInput(input);
      setQrOpacity(1);
    }, 150);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input]);

  const resolvedBg = useCallback(() => {
    switch (bgMode) {
      case "transparent": return "transparent";
      case "white": return "#ffffff";
      case "black": return "#000000";
      case "custom": return customBg;
    }
  }, [bgMode, customBg]);

  const exportBgColor = useCallback(() => {
    if (!exportBg) return "transparent";
    return resolvedBg() === "transparent" ? "transparent" : resolvedBg();
  }, [exportBg, resolvedBg]);

  const fileSlug = useCallback(() => {
    const clean = debouncedInput.replace(/[^a-zA-Z0-9]/g, "-").slice(0, 12) || "empty";
    const date = new Date().toISOString().slice(0, 10);
    return `qr-${clean}-${date}`;
  }, [debouncedInput]);

  const handleDownloadSVG = useCallback(() => {
    if (!debouncedInput) return;
    setDownloading("svg");

    const bg = exportBgColor();
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.left = "-9999px";
    document.body.appendChild(container);

    const svgEl = document.querySelector(".qr-wrapper svg");
    if (!svgEl) {
      document.body.removeChild(container);
      setDownloading(null);
      return;
    }

    const clone = svgEl.cloneNode(true) as SVGElement;
    if (bg !== "transparent") {
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("width", "100%");
      rect.setAttribute("height", "100%");
      rect.setAttribute("fill", bg);
      clone.insertBefore(rect, clone.firstChild);
    }

    const svgData = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileSlug()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(container);

    setTimeout(() => setDownloading(null), 800);
  }, [debouncedInput, exportBgColor, fileSlug]);

  const handleDownloadPNG = useCallback(() => {
    if (!debouncedInput) return;
    setDownloading("png");

    const size = 480;
    const bg = exportBgColor();

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setDownloading(null); return; }

    if (bg !== "transparent") {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
    }

    const svgEl = document.querySelector(".qr-wrapper svg");
    if (!svgEl) { setDownloading(null); return; }

    const clone = svgEl.cloneNode(true) as SVGElement;
    clone.setAttribute("width", String(size));
    clone.setAttribute("height", String(size));

    const svgData = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, size, size);
      canvas.toBlob((blob) => {
        if (!blob) { setDownloading(null); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileSlug()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        setTimeout(() => setDownloading(null), 800);
      }, "image/png");
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  }, [debouncedInput, exportBgColor, fileSlug]);

  const isCustomFgSelected = !FG_SWATCHES.some((s) => s.color === fgColor);

  return (
    <div data-theme={theme} style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", transition: "background 0.2s, color 0.2s" }}>
      <div style={{ maxWidth: 620, margin: "0 auto", padding: "40px 24px 60px" }}>
        {/* Header */}
        <div className="animate-fade-up stagger-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 20, fontWeight: 600 }}>qr01.</div>
          <div className="theme-toggle">
            <button className={theme === "dark" ? "active" : ""} onClick={() => setTheme("dark")}>dark</button>
            <span style={{ color: "var(--muted)" }}>/</span>
            <button className={theme === "light" ? "active" : ""} onClick={() => setTheme("light")}>light</button>
          </div>
        </div>

        {/* Input */}
        <div className="input-section animate-fade-up stagger-2" style={{ marginBottom: 32 }}>
          <span className="input-label">input</span>
          <input
            className="qr-input"
            type="text"
            placeholder="enter a url, text, email, anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoFocus
          />
        </div>

        {/* QR Code */}
        <div className="qr-container animate-fade-up stagger-3" style={{ marginBottom: 40 }}>
          {debouncedInput ? (
            <div className="qr-wrapper" style={{ opacity: qrOpacity, transition: "opacity 0.12s ease" }}>
              <QRCodeSVG
                value={debouncedInput}
                size={240}
                level="M"
                fgColor={fgColor}
                bgColor={resolvedBg() === "transparent" ? "rgba(0,0,0,0)" : resolvedBg()}
                style={{ display: "block" }}
              />
            </div>
          ) : (
            <div className="qr-placeholder">
              {Array.from({ length: 64 }).map((_, i) => (
                <div key={i} className="qr-placeholder-dot" style={{ opacity: [0.08, 0.18, 0.25, 0.1, 0.22, 0.06][i % 6] }} />
              ))}
            </div>
          )}
        </div>

        {/* Style section */}
        <div className="animate-fade-up stagger-4" style={{ marginBottom: 32 }}>
          <div className="section-divider">style</div>

          {/* FG swatches */}
          <div className="swatch-row">
            <span className="swatch-label">fg</span>
            {FG_SWATCHES.map((s) => (
              <button
                key={s.name}
                className={`swatch${fgColor === s.color ? " selected" : ""}`}
                onClick={() => setFgColor(s.color)}
                title={s.name}
              >
                <div className="swatch-inner" style={{ background: s.color, border: s.color === "#ffffff" ? "1px solid var(--border)" : undefined }} />
              </button>
            ))}
            <button
              className={`swatch swatch-custom${isCustomFgSelected ? " selected" : ""}`}
              title="custom"
            >
              <div className="swatch-inner" style={{ background: isCustomFgSelected ? fgColor : customFg }} />
              <input
                type="color"
                value={isCustomFgSelected ? fgColor : customFg}
                onChange={(e) => { setCustomFg(e.target.value); setFgColor(e.target.value); }}
              />
            </button>
          </div>

          {/* BG options */}
          <div className="swatch-row">
            <span className="swatch-label">bg</span>
            {(["transparent", "white", "black"] as BgMode[]).map((mode) => (
              <button
                key={mode}
                className={`bg-option${bgMode === mode ? " selected" : ""}`}
                onClick={() => setBgMode(mode)}
              >
                {mode}
              </button>
            ))}
            <div style={{ position: "relative" }}>
              <button
                className={`bg-option${bgMode === "custom" ? " selected" : ""}`}
                onClick={() => setBgMode("custom")}
                style={{ paddingRight: bgMode === "custom" ? 34 : 14 }}
              >
                custom
              </button>
              {bgMode === "custom" && (
                <input
                  type="color"
                  value={customBg}
                  onChange={(e) => setCustomBg(e.target.value)}
                  style={{
                    position: "absolute",
                    right: 6,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 20,
                    height: 20,
                    border: "none",
                    padding: 0,
                    background: "none",
                    cursor: "pointer",
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Export section */}
        <div className="animate-fade-up stagger-5">
          <div className="section-divider">export</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button className={`export-btn${downloading === "png" ? " downloading" : ""}`} onClick={handleDownloadPNG} disabled={!debouncedInput}>
              <span>{downloading === "png" ? "[ downloading... ]" : "[ PNG ]"}</span>
            </button>
            <button className={`export-btn${downloading === "svg" ? " downloading" : ""}`} onClick={handleDownloadSVG} disabled={!debouncedInput}>
              <span>{downloading === "svg" ? "[ downloading... ]" : "[ SVG ]"}</span>
            </button>
            <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }} />
            <button className={`toggle-btn${exportBg ? " active" : ""}`} onClick={() => setExportBg(true)}>with bg</button>
            <button className={`toggle-btn${!exportBg ? " active" : ""}`} onClick={() => setExportBg(false)}>without bg</button>
          </div>
        </div>

        {/* Hidden canvas for PNG export */}
        <div ref={hiddenCanvasContainerRef} style={{ position: "absolute", left: -9999 }}>
          {debouncedInput && (
            <QRCodeCanvas
              value={debouncedInput}
              size={480}
              level="M"
              fgColor={fgColor}
              bgColor={exportBgColor()}
            />
          )}
        </div>
      </div>
    </div>
  );
}
