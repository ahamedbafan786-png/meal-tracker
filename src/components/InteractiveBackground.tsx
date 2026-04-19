import React, { useEffect, useState } from 'react';
import './InteractiveBackground.css';

export const InteractiveBackground: React.FC = () => {
  const [pulse, setPulse] = useState(false);
  const [slideRatio, setSlideRatio] = useState(0.5); // 0.0 to 1.0 depending on pill selection

  useEffect(() => {
    // 1. Click/Tap Interaction: Trigger a localized pulse of light
    const handlePointerDown = (e: PointerEvent) => {
      setPulse(true);
      // Let it settle back
      setTimeout(() => setPulse(false), 350);
    };

    window.addEventListener('pointerdown', handlePointerDown);

    // 2. Slide Interaction: Capture the drag ratio from MealTracker
    const handleSlide = (e: Event) => {
      const customEvent = e as CustomEvent<{ ratio: number }>;
      // Clamp the ratio just to be safe
      const ratio = Math.max(0, Math.min(1, customEvent.detail.ratio));
      setSlideRatio(ratio);
    };

    window.addEventListener('app:slide', handleSlide);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('app:slide', handleSlide);
    };
  }, []);

  // Map the 0.0 - 1.0 ratio to a pixel offset range (-50px to +50px)
  // When ratio = 0.5 (center), offset = 0
  const normalizedOffset = (slideRatio - 0.5) * 100; 

  return (
    <div className="interactive-bg-container">
      {/* Lights Layer: These move faster to create parallax depth */}
      <div 
        className={`bg-orb orb-primary ${pulse ? 'orb-pulse' : ''}`}
        style={pulse ? {} : { transform: `translate(${normalizedOffset * 2.5}px, 0)` }} 
      />
      <div 
        className={`bg-orb orb-secondary ${pulse ? 'orb-pulse' : ''}`}
        style={pulse ? {} : { transform: `translate(${normalizedOffset * -1.8}px, 0)` }} 
      />

      {/* Fabric Mesh Layer: Moves slower */}
      <div 
        className="bg-fabric-mesh"
        style={{ transform: `translate(${normalizedOffset * -1.2}px, 0)` }}
      />
    </div>
  );
};
