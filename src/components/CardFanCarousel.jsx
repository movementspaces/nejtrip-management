import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";

const MAX_VISIBLE = 7;
const HALF = 3;

const FAN_POSITIONS = [
  { rot: -21, scale: 0.6, x: -30, y: 7.3, zIndex: 1 },
  { rot: -14, scale: 0.75, x: -22, y: 4.0, zIndex: 2 },
  { rot: -7,  scale: 0.85, x: -11, y: 1.3, zIndex: 3 },
  { rot: 0,   scale: 1.05, x: 0,   y: 0.0, zIndex: 10 },
  { rot: 7,   scale: 0.85, x: 11,  y: 1.3, zIndex: 3 },
  { rot: 14,  scale: 0.75, x: 22,  y: 4.0, zIndex: 2 },
  { rot: 21,  scale: 0.6, x: 30,  y: 7.3, zIndex: 1 },
];

function getResponsiveMultiplier(width) {
  if (width < 480) return 0.35;
  if (width < 640) return 0.5;
  if (width < 768) return 0.65;
  if (width < 1024) return 0.8;
  return 1.0;
}

function getHeightMultiplier(width) {
  let idealPx;
  if (width < 480) idealPx = 22 * 16;
  else if (width < 640) idealPx = 26 * 16;
  else if (width < 768) idealPx = 28 * 16;
  else if (width < 1024) idealPx = 34 * 16;
  else idealPx = 38 * 16;

  const available = window.innerHeight * 0.7;
  if (available >= idealPx) return 1;
  return available / idealPx;
}

function getSlotConfig(totalCards, slot) {
  if (totalCards >= MAX_VISIBLE) return FAN_POSITIONS[slot];
  const center = totalCards >> 1;
  const distance = totalCards > 1 ? (slot - center) / center : 0;
  const absDistance = Math.abs(distance);
  return {
    rot: distance * 21,
    scale: 1.05 - 0.45 * absDistance,
    x: distance * 30,
    y: absDistance * absDistance * 7.3,
    zIndex: 10 - Math.abs(slot - center),
  };
}

const ARROW_CLASSES =
  "relative flex items-center justify-center rounded-full bg-[#1092B6] text-white cursor-pointer shrink-0 z-30 outline-none hover:bg-[#0c7a99] hover:scale-105 active:scale-95 transition-all duration-300";

export default function CardFanCarousel({ cards }) {
  const containerRef = useRef(null);
  const isAnimating = useRef(false);
  const hasEntered = useRef(false);
  const directionRef = useRef(null);
  const prevVisible = useRef(new Set());

  const totalCards = cards.length;
  const needsPagination = totalCards > 1;
  const visibleSlots = Math.min(MAX_VISIBLE, totalCards);
  const halfSlots = Math.floor(visibleSlots / 2);
  const [centerIndex, setCenterIndex] = useState(halfSlots);

  const getVisibleMap = useCallback((center) => {
    const map = new Map();
    for (let slot = 0; slot < visibleSlots; slot++) {
      map.set(((center + slot - halfSlots) % totalCards + totalCards) % totalCards, slot);
    }
    return map;
  }, [totalCards, visibleSlots, halfSlots]);

  const cycle = useCallback((direction) => {
    if (isAnimating.current || !needsPagination) return;
    isAnimating.current = true;
    directionRef.current = direction;
    setCenterIndex(prev =>
      direction === "right" ? (prev + 1) % totalCards : (prev - 1 + totalCards) % totalCards
    );
  }, [totalCards, needsPagination]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !totalCards) return;

    const cardElements = Array.from(container.querySelectorAll(".fan-card"));
    if (!cardElements.length) return;

    const visibleMap = getVisibleMap(centerIndex);
    const previouslyVisible = prevVisible.current;
    const direction = directionRef.current;
    const isFirstMount = !hasEntered.current;
    const multiplier = getResponsiveMultiplier(window.innerWidth);
    const hMult = getHeightMultiplier(window.innerWidth);
    const config = (slot) => getSlotConfig(visibleSlots, slot);

    if (isFirstMount) isAnimating.current = true;

    let completedCount = 0;
    const visibleCount = visibleMap.size;
    const onCardDone = () => {
      if (++completedCount >= visibleCount) {
        isAnimating.current = false;
        if (isFirstMount) hasEntered.current = true;
      }
    };

    cardElements.forEach((card, cardIndex) => {
      const slot = visibleMap.get(cardIndex);
      const wasVisible = previouslyVisible.has(cardIndex);

      if (slot !== undefined) {
        const { x, y, rot, scale, zIndex } = config(slot);
        const target = {
          x: `${x * multiplier}rem`,
          xPercent: -50,
          y: `${y * hMult}rem`,
          rotation: rot,
          scale,
          opacity: 1,
          zIndex,
        };

        if (isFirstMount) {
          gsap.set(card, { x: 0, xPercent: -50, y: `${12 * hMult}rem`, rotation: 0, scale: 0.5, opacity: 0 });
          gsap.to(card, { ...target, duration: 0.8, ease: "elastic.out(1.05,.78)", delay: 0.1 + slot * 0.04, onComplete: onCardDone });
        } else if (!wasVisible) {
          const enterX = direction === "right" ? 40 : -40;
          gsap.set(card, { x: `${enterX}rem`, xPercent: -50, y: `${y * hMult}rem`, rotation: direction === "right" ? 30 : -30, scale: 0.5, opacity: 0 });
          gsap.to(card, { ...target, duration: 0.35, ease: "power2.out", onComplete: onCardDone });
        } else {
          gsap.to(card, { ...target, duration: 0.35, ease: "power2.out", onComplete: onCardDone });
        }
      } else if (wasVisible) {
        const exitX = direction === "right" ? -40 : 40;
        gsap.to(card, { x: `${exitX}rem`, xPercent: -50, opacity: 0, scale: 0.5, rotation: direction === "right" ? -30 : 30, duration: 0.25, ease: "power2.in", zIndex: 0 });
      } else if (isFirstMount) {
        gsap.set(card, { opacity: 0, scale: 0.3, x: 0, xPercent: -50, y: 0, zIndex: 0 });
      }
    });

    prevVisible.current = new Set(visibleMap.keys());

    // Hover interactions
    const visibleEntries = [];
    cardElements.forEach((el, i) => {
      const slot = visibleMap.get(i);
      if (slot !== undefined) visibleEntries.push({ el, slot });
    });
    visibleEntries.sort((a, b) => a.slot - b.slot);

    let activeSlot = null;
    let leaveTimer = null;
    const centerSlot = visibleEntries.length >> 1;

    const updateHoverLayout = (hoveredSlot) => {
      const mult = getResponsiveMultiplier(window.innerWidth);
      const hM = getHeightMultiplier(window.innerWidth);

      visibleEntries.forEach(({ el, slot }) => {
        const config = getSlotConfig(visibleSlots, slot);
        
        let targetX = config.x * mult;
        let targetY = config.y * hM;
        let targetRot = config.rot;
        let targetScale = config.scale;
        let targetZ = config.zIndex;

        if (hoveredSlot !== null) {
          if (slot === hoveredSlot) {
            targetY -= 1.5;
            targetRot *= 0.9;
            targetScale *= 1.05;
            targetZ = 20;
          } else {
            const push = slot < hoveredSlot ? -1.5 : 1.5;
            targetX += push;
            targetScale *= 0.98;
          }
        }

        gsap.to(el, {
          x: `${targetX}rem`,
          xPercent: -50,
          y: `${targetY}rem`,
          rotation: targetRot,
          scale: targetScale,
          zIndex: targetZ,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto"
        });
      });
    };

    const enterHandlers = visibleEntries.map(({ el, slot }) => {
      const handler = () => {
        if (isAnimating.current) return;
        if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
        if (activeSlot !== slot) { activeSlot = slot; updateHoverLayout(slot); }
      };
      el.addEventListener("mouseenter", handler);
      return { el, handler };
    });

    const onMouseLeave = () => {
      if (isAnimating.current) return;
      if (leaveTimer) clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => { activeSlot = null; updateHoverLayout(null); }, 50);
    };
    container.addEventListener("mouseleave", onMouseLeave);

    const onResize = () => { if (!isAnimating.current) updateHoverLayout(activeSlot); };
    window.addEventListener("resize", onResize);

    return () => {
      enterHandlers.forEach(({ el, handler }) => el.removeEventListener("mouseenter", handler));
      container.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      if (leaveTimer) clearTimeout(leaveTimer);
    };
  }, [centerIndex, totalCards, getVisibleMap, needsPagination]);

  if (!totalCards) return null;

  const chevron = (dir) => (
    <svg className="w-5 h-5 md:w-6 md:h-6 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={dir === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6"} />
    </svg>
  );

  const touchStartX = useRef(null);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      cycle(diff > 0 ? "right" : "left");
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col items-center w-full relative z-20">
      <div className="flex items-start justify-center w-full max-w-[100vw] overflow-visible">
        <div
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fan-layout flex relative justify-center items-start pt-4 sm:pt-6 w-full h-[26rem] sm:h-[30rem] md:h-[34rem] lg:h-[38rem] max-w-[80rem] touch-pan-y"
        >
          {cards.map((card, index) => {
            const image = (
              <div className="relative w-full h-full overflow-hidden rounded-2xl bg-gray-900 group">
                <img src={card.imgUrl} loading="lazy" alt={card.title} className="absolute inset-0 w-full h-full object-cover z-10 transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-90 transition-opacity duration-500 z-10"></div>
                
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 flex flex-col justify-end z-20">
                  <p className="text-white/90 text-xs md:text-sm font-semibold tracking-wider uppercase mb-1">{card.subtitle}</p>
                  <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold uppercase tracking-tight text-white mb-2 sm:mb-4 lg:mb-6 leading-none">
                    {card.title}
                  </h3>
                  {card.cities && (
                    <div className="flex flex-wrap gap-1 sm:gap-2">
                      {card.cities.map((city, i) => (
                        <span key={i} className="px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md bg-black/40 backdrop-blur-md border border-white/20 text-white text-[9px] sm:text-[10px] md:text-xs font-semibold tracking-wide">
                          {city}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
            return (
              <div key={index} className="fan-card absolute top-2 sm:top-4 left-1/2 w-full max-w-[280px] sm:max-w-[320px] md:max-w-[360px] aspect-[4/5]">
                {card.linkUrl ? (
                  <a href={card.linkUrl} target={card.linkUrl.startsWith("http") ? "_blank" : "_self"} rel="noopener noreferrer" className="block w-full h-full cursor-pointer">{image}</a>
                ) : image}
              </div>
            );
          })}
        </div>
      </div>

      {needsPagination && (
        <div className="flex items-center justify-center gap-4 mt-10 md:mt-16 z-30">
          <button className={`${ARROW_CLASSES} w-[40px] h-[40px] md:w-[48px] md:h-[48px] aspect-square`} onClick={() => cycle("left")} aria-label="Previous">
            {chevron("left")}
          </button>
          
          <div className="flex gap-2 mx-2 items-center">
            {Array.from({ length: totalCards }).map((_, i) => (
              <div
                key={i}
                onClick={() => goToCard(i)}
                style={{
                  width: i === centerIndex ? '8px' : '6px',
                  height: i === centerIndex ? '8px' : '6px',
                }}
                className={`transition-all duration-300 rounded-full cursor-pointer shrink-0 ${i === centerIndex ? "bg-[#1092B6]" : "bg-gray-300 hover:bg-gray-400"}`}
                aria-label={`Go to card ${i + 1}`}
                role="button"
                tabIndex={0}
              />
            ))}
          </div>

          <button className={`${ARROW_CLASSES} w-[40px] h-[40px] md:w-[48px] md:h-[48px] aspect-square`} onClick={() => cycle("right")} aria-label="Next">
            {chevron("right")}
          </button>
        </div>
      )}
    </div>
  );
}
