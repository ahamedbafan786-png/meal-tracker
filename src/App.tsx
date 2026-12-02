import { useState, useEffect } from 'react';
import MealTracker from './MealTracker';
import { Toaster } from './components/ui/sonner';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 3.5 sec timer to trigger fade out
    const fadeTimer = setTimeout(() => {
      setIsLoading(false);
    }, 3500);
    
    // 4.0 sec timer to unmount completely
    const unmountTimer = setTimeout(() => {
      setIsVisible(false);
    }, 4000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  return (
    <>
      {isVisible && (
        <div className={`loading-screen ${!isLoading ? 'fade-out' : ''}`}>
          <div className="loading-glass-card">
            <div className="loading-joke">"aagya gandu"</div>
            <div className="loading-spinner"></div>
          </div>
        </div>
      )}
      <MealTracker />
      <Toaster theme="dark" position="top-center" richColors />
    </>
  );
}

export default App;
