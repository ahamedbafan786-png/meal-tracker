import React, { useState, useEffect, useRef } from 'react';

interface AIChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AIChatbot({ isOpen, onClose }: AIChatbotProps) {
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hi! I'm your Nutrition AI 🤖\\nAsk me what to eat, or how to hit your macros!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Mock AI Response Engine
    setTimeout(() => {
      setIsTyping(false);
      let aiResponse = "I recommend adding 150g of grilled chicken breast. It provides ~45g of clean protein with very zero carbs. 🍗";
      
      const lowerInput = userMsg.content.toLowerCase();
      if (lowerInput.includes('calories') || lowerInput.includes('much')) {
        aiResponse = "Based on your current goal of 1900 kcal, try keeping this meal under 400 kcal. A large salad with lean protein is perfect!";
      } else if (lowerInput.includes('healthy') || lowerInput.includes('options')) {
        aiResponse = "Some great healthy options: Greek yogurt with berries, hard-boiled eggs, or a handful of almonds! 🥗";
      }

      setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);

      // Mock ElevenLabs Voice Activation
      if (voiceEnabled) {
        console.log("🗣️ [ElevenLabs Mock] Playing audio for:", aiResponse);
      }
    }, 1500);
  };

  return (
    <>
      {/* Top Half: Transparent Overlay */}
      <div 
        onClick={onClose}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "50vh",
          zIndex: 9999,
          background: "transparent",
          cursor: "pointer"
        }}
      />

      {/* Bottom Half: Pure Black Chatbot UI */}
      <div 
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: "50vh",
          background: "#000000",
          zIndex: 10000,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          borderTop: "1px solid #333",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 -20px 60px rgba(0,0,0,0.8)",
          fontFamily: "'Inter', sans-serif",
          animation: "slideUpChat 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards"
        }}
      >
        <style>
          {`
            @keyframes slideUpChat {
              from { transform: translateY(100%); }
              to { transform: translateY(0); }
            }
            .chat-scroll::-webkit-scrollbar { display: none; }
          `}
        </style>

        {/* Header */}
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid #1a1a1a",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 10px #10B981" }} />
            <span style={{ color: "#fff", fontWeight: 600, fontSize: 16 }}>Nutrition AI</span>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button 
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              style={{
                background: voiceEnabled ? "rgba(16, 185, 129, 0.15)" : "rgba(255,255,255,0.05)",
                border: `1px solid ${voiceEnabled ? "rgba(16, 185, 129, 0.3)" : "rgba(255,255,255,0.1)"}`,
                color: voiceEnabled ? "#10B981" : "#888",
                padding: "6px 12px",
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.2s"
              }}
            >
              {voiceEnabled ? "🔊 Voice On" : "🔈 Voice Off"}
            </button>
            <button 
              onClick={onClose}
              style={{ background: "none", border: "none", color: "#666", fontSize: 24, cursor: "pointer", lineHeight: 1 }}
            >
              ×
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="chat-scroll" style={{
          flex: 1,
          padding: "20px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 16
        }}>
          {messages.map((msg, idx) => (
            <div 
              key={idx}
              style={{
                alignSelf: msg.role === 'user' ? "flex-end" : "flex-start",
                maxWidth: "85%",
                background: msg.role === 'user' ? "#222" : "transparent",
                color: msg.role === 'user' ? "#fff" : "#ddd",
                padding: msg.role === 'user' ? "12px 16px" : "4px 8px",
                borderRadius: msg.role === 'user' ? "18px 18px 4px 18px" : 0,
                fontSize: 14,
                lineHeight: 1.5,
                borderLeft: msg.role === 'ai' ? "2px solid #333" : "none",
                whiteSpace: "pre-wrap"
              }}
            >
              {msg.role === 'ai' && <div style={{ fontSize: 11, color: "#666", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>AI Assistant</div>}
              {msg.content}
            </div>
          ))}
          {isTyping && (
            <div style={{ alignSelf: "flex-start", padding: "4px 8px", borderLeft: "2px solid #333" }}>
              <div style={{ fontSize: 11, color: "#666", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>AI Assistant</div>
              <div style={{ display: "flex", gap: 4, alignItems: "center", height: 21 }}>
                <span className="dot" style={{ width: 4, height: 4, background: "#888", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out both" }} />
                <span className="dot" style={{ width: 4, height: 4, background: "#888", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out both", animationDelay: "0.2s" }} />
                <span className="dot" style={{ width: 4, height: 4, background: "#888", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out both", animationDelay: "0.4s" }} />
              </div>
              <style>
                {`
                  @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); }
                    40% { transform: scale(1); }
                  }
                `}
              </style>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div style={{
          padding: "16px",
          borderTop: "1px solid #1a1a1a",
          background: "#050505"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            background: "#161616",
            borderRadius: 24,
            padding: "6px 6px 6px 16px",
            border: "1px solid #2a2a2a"
          }}>
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about your diet..."
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: 14,
                outline: "none"
              }}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim()}
              style={{
                background: input.trim() ? "#fff" : "#333",
                color: "#000",
                border: "none",
                width: 32,
                height: 32,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: input.trim() ? "pointer" : "default",
                transition: "all 0.2s"
              }}
            >
              ↑
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
