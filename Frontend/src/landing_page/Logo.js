import React from "react";

// Axovest logo: icon + two-tone wordmark.
//   <Logo />            -> for white backgrounds
//   <Logo light />      -> for dark backgrounds
//   <Logo height={28} />
function Logo({ height = 36, light = false }) {
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", gap: height * 0.3 }}
    >
      <img
        src="/brand/logo-mark.svg"
        alt=""
        aria-hidden="true"
        style={{ height, width: height }}
      />
      <span
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 800,
          fontSize: height * 0.62,
          letterSpacing: "-0.02em",
          color: light ? "#FFFFFF" : "#0B1F3A",
          lineHeight: 1,
        }}
      >
        Axo<span style={{ color: light ? "#34D399" : "#059669" }}>vest</span>
      </span>
    </span>
  );
}

export default Logo;
