import React from "react";

interface ActivityRingProps {
  value: number;
  max: number;
  color: string;
  colorEnd?: string;
  label: string;
  unit: string;
  size?: number;
  strokeWidth?: number;
  onEditGoal?: () => void;
}

export const ActivityRing = React.memo(({
  value,
  max,
  color,
  colorEnd,
  label,
  unit,
  size = 100,
  strokeWidth = 12,
  onEditGoal
}: ActivityRingProps) => {
  const pct = Math.min((value / max) * 100, 100);
  const over = value > max;
  const isComplete = value >= max && max > 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const center = size / 2;
  const endColor = colorEnd || color;
  const gradId = `ring-grad-${label}`;

  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,position:"relative"}} onClick={onEditGoal}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)",filter:`drop-shadow(0 0 8px ${color}55)`,cursor:"pointer"}}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Fill */}
        <circle cx={center} cy={center} r={radius}
          fill="none" stroke={over?"#ff4d4d":`url(#${gradId})`} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={isNaN(offset) ? 0 : offset}
          style={{transition:"stroke-dashoffset 0.8s cubic-bezier(0.25, 1, 0.5, 1)"}}
        />
        {/* Glow cap at the tip */}
        {pct > 3 && !isNaN(pct) && (
          <circle
            cx={center + radius * Math.cos((pct / 100) * 2 * Math.PI)}
            cy={center + radius * Math.sin((pct / 100) * 2 * Math.PI)}
            r={strokeWidth / 2 + 2}
            fill={over ? "#ff4d4d" : endColor}
            style={{filter:`blur(3px)`,opacity:0.7}}
          />
        )}
      </svg>
      <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",textAlign:"center",lineHeight:1}}>
        <div style={{fontSize:size > 80 ? 18 : 14,fontWeight:900,color:over?"#ff4d4d":"#fff",fontFamily:"'Inter',sans-serif"}}>{value}</div>
        <div style={{fontSize:8,color:"rgba(255,255,255,0.4)",fontWeight:700,marginTop:1,letterSpacing:0.5}}>{unit.trim().toUpperCase()}</div>
      </div>
      <div style={{fontSize:10,fontWeight:700,color:isComplete?color:"rgba(255,255,255,0.5)",letterSpacing:0.5,marginTop:-2}}>
        {label} {isComplete && "🎉"}
      </div>
    </div>
  );
});
