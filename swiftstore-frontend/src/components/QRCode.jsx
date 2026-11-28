import React, { useMemo } from "react";
import { createQRCodeMatrix } from "../utils/qrcode";

/**
 * High-performance, zero-dependency SVG QR Code renderer for SwiftStore digital receipts.
 */
const QRCode = ({
  value = "",
  size = 180,
  bgColor = "#ffffff",
  fgColor = "#0f172a",
  className = "",
}) => {
  const matrix = useMemo(() => {
    try {
      return createQRCodeMatrix(value || "SWIFTSTORE");
    } catch (err) {
      console.error("Failed to generate QR code matrix:", err);
      return [];
    }
  }, [value]);

  if (!matrix || matrix.length === 0) {
    return <div style={{ width: size, height: size, background: bgColor }} />;
  }

  const N = matrix.length;
  // Border quiet zone of 2 modules
  const quietZone = 2;
  const viewBoxSize = N + quietZone * 2;

  // Build SVG path data for all dark modules for optimal rendering performance
  let path = "";
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (matrix[r][c] === 1) {
        path += `M${c + quietZone},${r + quietZone}h1v1h-1z `;
      }
    }
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      width={size}
      height={size}
      className={`swiftstore-qr ${className}`}
      style={{
        borderRadius: "10px",
        background: bgColor,
        padding: "8px",
        boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
      }}
      shapeRendering="crispEdges"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill={bgColor} />
      <path d={path} fill={fgColor} />
    </svg>
  );
};

export default QRCode;
