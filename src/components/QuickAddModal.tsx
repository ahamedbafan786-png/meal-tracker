import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { MealItem } from "../lib/meal-utils";

interface QuickAddModalProps {
  isOpen: boolean;
  activeMeal: string;
  onSave: (item: MealItem) => void;
  onClose: () => void;
}

export function QuickAddModal({ isOpen, activeMeal, onSave, onClose }: QuickAddModalProps) {
  const [name, setName] = useState("");
  const [cal, setCal] = useState("");
  const [pro, setPro] = useState("");

  const handleSave = () => {
    if (!name.trim()) return;
    const c = parseInt(cal);
    const p = parseInt(pro);
    
    onSave({
      id: "custom_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
      name: name.trim(),
      cal: isNaN(c) ? 0 : c,
      pro: isNaN(p) ? 0 : p,
      baseAmt: 1,
      unit: "serving"
    });
    setName("");
    setCal("");
    setPro("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm rounded-[24px] p-7 bg-[rgba(25,25,25,0.65)] border-[rgba(255,255,255,0.08)] shadow-[0_20px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-3xl">
        <DialogTitle className="font-syne text-[22px] font-extrabold text-white flex items-center gap-2 mb-1">
          <span style={{ background: "linear-gradient(135deg,#e0e0e0,#fff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Quick Add</span>
          <span style={{ fontSize: 18 }}>✨</span>
        </DialogTitle>
        <DialogDescription className="text-[13px] text-white/60 mb-6">
          Create a custom food for {activeMeal}
        </DialogDescription>
        
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 8 }}>FOOD NAME</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. Grandma's Cookies"
            autoFocus
            style={{ width: "100%", padding: "14px 16px", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, color: "#fff", fontSize: 16, fontWeight: 600, fontFamily: "inherit", outline: "none", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}
          />
        </div>

        <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: "rgba(247, 98, 10, 0.9)", fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 8 }}>CALORIES</label>
            <input type="number" value={cal} onChange={e => setCal(e.target.value)}
              placeholder="0"
              style={{ width: "100%", padding: "14px 16px", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, color: "#fff", fontSize: 18, fontWeight: 800, fontFamily: "Syne,sans-serif", outline: "none", textAlign: "center", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: "rgba(61, 214, 140, 0.9)", fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 8 }}>PROTEIN (g)</label>
            <input type="number" value={pro} onChange={e => setPro(e.target.value)}
              placeholder="0"
              style={{ width: "100%", padding: "14px 16px", background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, color: "#fff", fontSize: 18, fontWeight: 800, fontFamily: "Syne,sans-serif", outline: "none", textAlign: "center", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onClose} style={{ flex: 0.8, padding: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 999, color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>Cancel</button>
          <button onClick={handleSave} style={{ flex: 1.2, padding: "14px", background: "linear-gradient(135deg,#3DD68C,#2bb872)", border: "1px solid rgba(61, 214, 140, 0.5)", borderRadius: 999, color: "#000", fontSize: 15, fontWeight: 800, cursor: "pointer", boxShadow: "0 8px 20px rgba(61, 214, 140, 0.35), inset 0 1px 1px rgba(255,255,255,0.5)", transition: "all 0.2s" }}>Add Item</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
