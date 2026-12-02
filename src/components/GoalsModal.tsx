import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";

interface GoalsModalProps {
  isOpen: boolean;
  goals: { cal: number; pro: number };
  onSave: (goals: { cal: number; pro: number }) => void;
  onClose: () => void;
}

export function GoalsModal({ isOpen, goals, onSave, onClose }: GoalsModalProps) {
  const [cal, setCal] = useState(goals.cal);
  const [pro, setPro] = useState(goals.pro);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm rounded-[24px] p-8 bg-[rgba(25,25,25,0.65)] border-[rgba(255,255,255,0.08)] shadow-[0_20px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-3xl">
        <DialogTitle className="font-syne text-[22px] font-extrabold text-white flex items-center gap-2 mb-2">
          🎯 Daily Goals
        </DialogTitle>
        <DialogDescription className="text-sm text-white/40 mb-5">
          Set your daily calorie and protein targets
        </DialogDescription>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, color: "#F7620A", fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 6 }}>CALORIES (kcal)</label>
          <input type="number" value={cal} onChange={e => { const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setCal(v); }}
            className="glass-input text-white"
            style={{ width: "100%", padding: "12px 16px", borderRadius: 12, fontSize: 22, fontWeight: 800, fontFamily: "Syne,sans-serif", textAlign: "center", background: "rgba(0,0,0,0.4)" }}
          />
          <div style={{ display: "flex", gap: 6, marginTop: 8, justifyContent: "center" }}>
            {[1500, 1800, 2000, 2200, 2500].map(v => (
              <button key={v} onClick={() => setCal(v)} style={{ background: cal === v ? "linear-gradient(135deg,#F7620A,#ff8c42)" : "rgba(255,255,255,0.05)", border: `1px solid ${cal === v ? "rgba(247,98,10,0.5)" : "rgba(255,255,255,0.06)"}`, borderRadius: 999, padding: "5px 10px", color: cal === v ? "#fff" : "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>{v}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 11, color: "#3DD68C", fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 6 }}>PROTEIN (g)</label>
          <input type="number" value={pro} onChange={e => { const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setPro(v); }}
            className="glass-input text-white"
            style={{ width: "100%", padding: "12px 16px", borderRadius: 12, fontSize: 22, fontWeight: 800, fontFamily: "Syne,sans-serif", textAlign: "center", background: "rgba(0,0,0,0.4)" }}
          />
          <div style={{ display: "flex", gap: 6, marginTop: 8, justifyContent: "center" }}>
            {[80, 100, 120, 150, 180].map(v => (
              <button key={v} onClick={() => setPro(v)} style={{ background: pro === v ? "linear-gradient(135deg,#3DD68C,#2bb872)" : "rgba(255,255,255,0.05)", border: `1px solid ${pro === v ? "rgba(61,214,140,0.5)" : "rgba(255,255,255,0.06)"}`, borderRadius: 999, padding: "5px 10px", color: pro === v ? "#000" : "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>{v}g</button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 999, color: "rgba(255,255,255,0.6)", fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>Cancel</button>
          <button onClick={() => { onSave({ cal, pro }); onClose(); }} style={{ flex: 1, padding: "12px", background: "linear-gradient(135deg,#F7620A,#ff8c42)", border: "none", borderRadius: 999, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", boxShadow: "0 6px 20px rgba(247,98,10,0.4)", transition: "all 0.2s" }}>Save Goals</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
