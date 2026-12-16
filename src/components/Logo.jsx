import React from "react"

const QuantSunLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Rays */}
    <line x1="20" y1="6" x2="20" y2="2"  stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="30" y1="10" x2="33" y2="7"  stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="34" y1="22" x2="38" y2="22" stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="10" y1="10" x2="7"  y2="7"  stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="6"  y1="22" x2="2"  y2="22" stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="27" y1="33" x2="30" y2="36" stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round" opacity="0.4"/>
    <line x1="13" y1="33" x2="10" y2="36" stroke="#C17F3A" strokeWidth="2.2" strokeLinecap="round" opacity="0.4"/>
    {/* Horizon */}
    <line x1="4" y1="30" x2="36" y2="30" stroke="#C17F3A" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    {/* Sun body — semicircle rising above horizon */}
    <path d="M 8 30 A 12 12 0 0 1 32 30" fill="#C17F3A"/>
    {/* Inner bright core */}
    <path d="M 12 30 A 8 8 0 0 1 28 30" fill="#F0A84A" opacity="0.55"/>
  </svg>
)


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// AI PROVIDER ADAPTER — swap provider without touching any feature code
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export { QuantSunLogo }
