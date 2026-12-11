import { useEffect, useRef, useState } from "react";

const HAND_SIZE = 64;
const EDGE_PADDING = 20;

export function FloatingHand() {
  const [pos, setPos] = useState({ x: 32, y: 140 });
  const [greetOpen, setGreetOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const velocityRef = useRef({ vx: 1.4, vy: 1.05 });
  const hoveredRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);

  hoveredRef.current = isHovered;

  useEffect(() => {
    let rafId = 0;

    const step = () => {
      if (!hoveredRef.current) {
        setPos((prev) => {
          const maxX = Math.max(
            EDGE_PADDING,
            window.innerWidth - HAND_SIZE - EDGE_PADDING
          );
          const maxY = Math.max(
            EDGE_PADDING,
            window.innerHeight - HAND_SIZE - EDGE_PADDING
          );

          let nextX = prev.x + velocityRef.current.vx;
          let nextY = prev.y + velocityRef.current.vy;

          if (nextX <= EDGE_PADDING || nextX >= maxX) {
            velocityRef.current.vx *= -1;
            nextX = Math.min(Math.max(nextX, EDGE_PADDING), maxX);
          }
          if (nextY <= EDGE_PADDING || nextY >= maxY) {
            velocityRef.current.vy *= -1;
            nextY = Math.min(Math.max(nextY, EDGE_PADDING), maxY);
          }

          return { x: nextX, y: nextY };
        });
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  function handleClick() {
    setGreetOpen(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setGreetOpen(false);
    }, 5000);
  }

  const showLeft =
    typeof window !== "undefined" && pos.x > window.innerWidth - 260;

  return (
    <div
      className="fixed z-50 select-none"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative flex items-center">
        {greetOpen && (
          <div
            role="status"
            aria-live="polite"
            className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-2xl border border-amber-300 bg-white px-4 py-2 text-sm font-bold text-[#431407] shadow-lg ${
              showLeft ? "right-20" : "left-20"
            }`}
          >
            HAII !!! How R U ????
          </div>
        )}

        <button
          type="button"
          onClick={handleClick}
          aria-label="Wave hello"
          title="Click me!"
          className="h-16 w-16 cursor-pointer overflow-hidden rounded-full border-2 border-amber-400 bg-[#fdf8f3] shadow-lg transition-transform hover:scale-110 active:scale-95"
        >
          <img
            src="/waving-hand.jpg"
            alt="Waving hand"
            className="h-full w-full object-cover"
            draggable={false}
          />
        </button>
      </div>
    </div>
  );
}
