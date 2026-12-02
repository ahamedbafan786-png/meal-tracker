import React, { useState, useEffect } from "react";
import { MealItem, scaleItem } from "../lib/meal-utils";

interface QtyInputProps {
  item: MealItem;
  qty: number;
  onChange: (qty: number) => void;
}

export const QtyInput = React.memo(({ item, qty, onChange }: QtyInputProps) => {
  const [localVal, setLocalVal] = useState(qty.toString());
  const isGram = item.unit === "g" || item.unit === "ml";
  const step = isGram ? item.baseAmt : 1;
  const min = isGram ? 5 : 1;
  const max = isGram ? 2000 : 20;
  const unitLabel = item.unit === "svg" ? "svg" : item.unit;

  useEffect(() => {
    if (parseFloat(localVal) !== qty) setLocalVal(qty.toString());
  }, [qty]);

  const handleManual = (val: string) => {
    setLocalVal(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) onChange(num);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginTop: 10, paddingLeft: 32 }}>
      <div className="qty-stepper">
        <button className="qty-stepper-btn" onClick={(e) => { e.stopPropagation(); onChange(Math.max(min, qty - step)); }}>−</button>
        <div style={{ display: "flex", alignItems: "baseline", gap: 2, padding: "0 8px", minWidth: 50, justifyContent: "center" }}>
          <input
            type="number"
            value={localVal}
            onClick={e => e.stopPropagation()}
            onBlur={() => setLocalVal(qty.toString())}
            onChange={e => handleManual(e.target.value)}
            style={{ width: 40, textAlign: "center", background: "transparent", border: "none", color: "#fff", fontSize: 16, fontWeight: 800, padding: 0, fontFamily: "Inter,sans-serif", outline: "none" }}
          />
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", fontWeight: 700 }}>{unitLabel}</span>
        </div>
        <button className="qty-stepper-btn" onClick={(e) => { e.stopPropagation(); onChange(Math.min(max, qty + step)); }}>+</button>
      </div>
    </div>
  );
});

interface ItemRowProps {
  item: MealItem;
  checked: boolean;
  qty: number;
  onToggle: (item: MealItem) => void;
  onQtyChange: (id: string, qty: number) => void;
  accent: string;
}

export const ItemRow = React.memo(({ item, checked, qty, onToggle, onQtyChange, accent }: ItemRowProps) => {
  const shown = checked ? scaleItem(item, qty) : { cal: item.cal, pro: item.pro };
  return (
    <div
      onClick={() => onToggle(item)}
      className={checked ? "glass-panel-active" : "glass-panel"}
      style={{
        padding: "12px 14px", cursor: "pointer", userSelect: "none",
        ...(checked ? { border: `1px solid ${accent}44` } : {})
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
          <div style={{ width: 22, height: 22, borderRadius: 999, background: checked ? accent : "rgba(255,255,255,0.04)", border: `2px solid ${checked ? accent : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0, boxShadow: checked ? `0 0 10px ${accent}55` : "none" }}>
            {checked && <span style={{ color: "#fff", fontSize: 10, fontWeight: 900 }}>✓</span>}
          </div>
          <span style={{ fontSize: 14, fontWeight: checked ? 700 : 500, color: checked ? "#fff" : "#bbb", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</span>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: checked ? accent : "#555" }}>{shown.cal}<span style={{ fontSize: 10, fontWeight: 500, color: "#444" }}> kcal</span></div>
          <div style={{ fontSize: 11, fontWeight: 700, color: checked ? "#3DD68C" : "#444" }}>{shown.pro}g<span style={{ fontSize: 9, color: "#444" }}> pro</span></div>
        </div>
      </div>
      {/* Base hint when unchecked */}
      {!checked && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", marginTop: 3, paddingLeft: 32 }}>per {item.baseAmt}{item.unit === "svg" ? " serving" : item.unit}</div>}
      {/* Qty controls when checked */}
      {checked && <QtyInput item={item} qty={qty} onChange={(q) => onQtyChange(item.id, q)} />}
    </div>
  );
});
