import React, { useState, useEffect, useRef, useMemo } from "react";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { MealItem } from "../lib/meal-utils";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

export const MEAL_ICONS: Record<string, string> = { Breakfast: "☀️", Lunch: "🍛", "Hi Tea": "🍵", Dinner: "🌙" };

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: MealItem) => void;
  activeMeal: string;
  alreadyAdded: (id: string) => boolean;
  customItems?: MealItem[];
  searchIndex: MealItem[];
}

export function SearchModal({
  isOpen,
  onClose,
  onAdd,
  activeMeal,
  alreadyAdded,
  customItems = [],
  searchIndex
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  const allSearchable = useMemo(() => [
    ...customItems.map(i => ({ ...i, _type: "custom" })),
    ...searchIndex
  ], [customItems, searchIndex]);

  const deduped = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const seen = new Set();
    return allSearchable.filter(item => {
      if (!item.name.toLowerCase().includes(q)) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    }).slice(0, 40);
  }, [query, allSearchable]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-[rgba(10,10,12,0.75)] border-[rgba(255,255,255,0.08)] shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
        <DialogTitle>
          <VisuallyHidden>Search Foods</VisuallyHidden>
        </DialogTitle>
        
        <div style={{ display: "flex", flexDirection: "column", height: "80vh", maxHeight: 600 }}>
          {/* Search bar */}
          <div style={{ background: "rgba(25, 25, 25, 0.45)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "16px 16px 12px", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: "rgba(0,0,0,0.3)", borderRadius: 14, padding: "10px 14px", border: "1px solid rgba(255,255,255,0.06)", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}>
              <span style={{ fontSize: 15, opacity: 0.5 }}>🔍</span>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={`Search any food → add to ${activeMeal}`}
                style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#fff", fontSize: 14, fontFamily: "inherit" }}
              />
              {query && <button onClick={() => setQuery("")} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 20, padding: 0, lineHeight: 1 }}>×</button>}
            </div>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 14px", color: "rgba(255,255,255,0.8)", cursor: "pointer", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>Cancel</button>
          </div>

          {/* Results */}
          <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px" }}>
            {!query.trim() && (
              <div style={{ textAlign: "center", paddingTop: 70, color: "#444" }}>
                <div style={{ fontSize: 36, marginBottom: 14 }}>🍽️</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#666" }}>Search across all 7 days</div>
                <div style={{ fontSize: 12, marginTop: 8, color: "#333", lineHeight: 1.6 }}>
                  Try "paneer", "dal", "poha",<br />"chana", "roti", "idli"...
                </div>
              </div>
            )}
            {query.trim() && deduped.length === 0 && (
              <div style={{ textAlign: "center", paddingTop: 70, color: "#444" }}>
                <div style={{ fontSize: 36, marginBottom: 14 }}>🤷</div>
                <div style={{ fontSize: 14 }}>No items found for "{query}"</div>
              </div>
            )}
            {deduped.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontSize: 10, color: "#555", fontWeight: 700, letterSpacing: 1.5, marginBottom: 6, paddingLeft: 2 }}>
                  {deduped.length} RESULT{deduped.length !== 1 ? "S" : ""}  ·  ADDING TO {activeMeal.toUpperCase()}
                </div>
                {deduped.map(item => {
                  const added = alreadyAdded(item.id);
                  return (
                    <div
                      key={item.id + (item._day || "") + (item._meal || "")}
                      onClick={() => { if (!added) onAdd(item); }}
                      className={added ? "glass-panel-active" : "glass-panel"}
                      style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: added ? "default" : "pointer", ...(added ? { border: `1px solid #3DD68C44`, background: `rgba(10, 10, 12, 0.4)` } : {}) }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: added ? "#3DD68C" : "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                        <div style={{ display: "flex", gap: 5, marginTop: 5, flexWrap: "wrap" }}>
                          {item._day && <span style={{ fontSize: 10, background: "#222", color: "#777", borderRadius: 6, padding: "2px 8px", fontWeight: 600 }}>{item._day}</span>}
                          {item._meal && <span style={{ fontSize: 10, background: "#222", color: "#555", borderRadius: 6, padding: "2px 8px", fontWeight: 600 }}>{MEAL_ICONS[item._meal]} {item._meal}</span>}
                          {item._type === "personal" && <span style={{ fontSize: 10, background: "#0d1a12", color: "#3DD68C", borderRadius: 6, padding: "2px 8px", fontWeight: 600 }}>⚡ Personal</span>}
                          {item._type === "fastfood" && <span style={{ fontSize: 10, background: "#1a1000", color: "#FFB800", borderRadius: 6, padding: "2px 8px", fontWeight: 600 }}>🍔 Fast Food</span>}
                          {item._type === "custom" && <span style={{ fontSize: 10, background: "rgba(247, 98, 10, 0.15)", color: "#F7620A", borderRadius: 6, padding: "2px 8px", fontWeight: 600 }}>✨ Custom</span>}
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
                        {added ? (
                          <span style={{ fontSize: 12, color: "#3DD68C", fontWeight: 800 }}>✓ Added</span>
                        ) : (
                          <>
                            <div style={{ fontSize: 13, fontWeight: 800, color: "#F7620A" }}>{item.cal}<span style={{ fontSize: 10, fontWeight: 500, color: "#444" }}> kcal</span></div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: "#3DD68C99" }}>{item.pro}g<span style={{ fontSize: 9, color: "#444" }}> pro</span></div>
                            <div style={{ fontSize: 10, color: "#444", marginTop: 2 }}>+ Add</div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
