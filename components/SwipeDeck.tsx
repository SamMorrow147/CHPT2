"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useMotionValue, useTransform, animate, PanInfo } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { SECTIONS } from "@/lib/sections";
import { SWIPE_CONFIG, SwipeDeckPhase } from "@/lib/swipeDeckConfig";

export default function SwipeDeck() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [phase, setPhase] = useState<SwipeDeckPhase>('idle');
  const [activeIndex, setActiveIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState<number | null>(null);
  const y = useMotionValue(0);
  const x = useMotionValue(0);
  const rotation = useMotionValue(0);
  const navInProgress = useRef(false);
  const wheelCommitted = useRef(false);
  const lastWheelTime = useRef(0);
  const scrollAccum = useRef(0);
  
  useEffect(() => {
    const currentCard = searchParams.get("card");
    const activeCard = SECTIONS[activeIndex].id;
    if (currentCard !== activeCard) {
      router.replace(`/?card=${activeCard}`, { scroll: false });
    }
  }, [activeIndex, router, searchParams]);
  
  const dragArcX = useTransform(y, [-300, 0, 300], [40, 0, -40]);
  const dragArcRotation = useTransform(y, [-300, 0, 300], [3, 0, -3]);
  
  const combinedX = useTransform(() => {
    if (phase === 'committing') return x.get();
    return dragArcX.get();
  });
  
  const combinedRotation = useTransform(() => {
    if (phase === 'committing') return rotation.get();
    return dragArcRotation.get();
  });
  
  const commitNav = useCallback((targetIndex: number, isNext: boolean) => {
    if (navInProgress.current) return;
    
    navInProgress.current = true;
    setNextIndex(targetIndex);
    setPhase('committing');
    
    const tY = isNext ? -(window.innerHeight + 100) : (window.innerHeight + 100);
    const tX = isNext ? SWIPE_CONFIG.EXIT_ARC_X : -SWIPE_CONFIG.EXIT_ARC_X;
    const tR = isNext ? SWIPE_CONFIG.EXIT_ARC_ROTATION : -SWIPE_CONFIG.EXIT_ARC_ROTATION;
    
    Promise.all([
      animate(y, tY, { type: "tween", duration: 0.35, ease: "easeOut" }),
      animate(x, tX, { type: "tween", duration: 0.35, ease: "easeOut" }),
      animate(rotation, tR, { type: "tween", duration: 0.35, ease: "easeOut" })
    ]).then(() => {
      setActiveIndex(targetIndex);
      setNextIndex(null);
      y.set(0);
      x.set(0);
      rotation.set(0);
      setPhase('idle');
      setTimeout(() => {
        navInProgress.current = false;
        wheelCommitted.current = false;
      }, 150);
    });
  }, [y, x, rotation]);
  
  const handleDragEnd = useCallback((_: any, info: PanInfo) => {
    if (phase !== 'dragging') return;
    
    const { offset } = info;
    const dist = Math.abs(offset.y);
    
    if (dist < SWIPE_CONFIG.DRAG_THRESHOLD) {
      setPhase('settling');
      setNextIndex(null);
      Promise.all([
        animate(y, 0, { type: "tween", duration: 0.25, ease: "easeOut" }),
        animate(x, 0, { type: "tween", duration: 0.25, ease: "easeOut" }),
        animate(rotation, 0, { type: "tween", duration: 0.25, ease: "easeOut" })
      ]).then(() => setPhase('idle'));
      return;
    }
    
    let target = activeIndex;
    const isNext = offset.y < 0;
    
    if (isNext && activeIndex < SECTIONS.length - 1) {
      target = activeIndex + 1;
    } else if (!isNext && activeIndex > 0) {
      target = activeIndex - 1;
    }
    
    if (target === activeIndex) {
      setPhase('settling');
      setNextIndex(null);
      Promise.all([
        animate(y, 0, { type: "tween", duration: 0.25, ease: "easeOut" }),
        animate(x, 0, { type: "tween", duration: 0.25, ease: "easeOut" }),
        animate(rotation, 0, { type: "tween", duration: 0.25, ease: "easeOut" })
      ]).then(() => setPhase('idle'));
      return;
    }
    
    commitNav(target, isNext);
  }, [phase, y, x, rotation, activeIndex, commitNav]);
  
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    
    if (navInProgress.current) return;
    if (phase === 'committing' || phase === 'settling') return;
    if (wheelCommitted.current) return;
    
    const now = Date.now();
    const gap = now - lastWheelTime.current;
    lastWheelTime.current = now;
    
    if (phase === 'idle') {
      wheelCommitted.current = false;
      scrollAccum.current = 0;
      setPhase('dragging');
    }
    
    if (phase !== 'dragging') return;
    
    const delta = Math.max(-50, Math.min(50, e.deltaY));
    scrollAccum.current -= delta;
    
    const atFirst = activeIndex === 0;
    const atLast = activeIndex === SECTIONS.length - 1;
    const tryPrev = scrollAccum.current > 0;
    const tryNext = scrollAccum.current < 0;
    
    if ((atFirst && tryPrev) || (atLast && tryNext)) {
      const elastic = Math.max(-50, Math.min(50, scrollAccum.current * 0.2));
      y.set(elastic);
      
      setTimeout(() => {
        if (phase === 'dragging') {
          animate(y, 0, { type: "tween", duration: 0.2, ease: "easeOut" }).then(() => {
            scrollAccum.current = 0;
            setPhase('idle');
            wheelCommitted.current = false;
          });
        }
      }, 100);
      return;
    }
    
    y.set(scrollAccum.current);
    
    const dist = Math.abs(scrollAccum.current);
    
    if (dist > SWIPE_CONFIG.DRAG_THRESHOLD && !wheelCommitted.current) {
      wheelCommitted.current = true;
      const isNext = scrollAccum.current < 0;
      let target = activeIndex;
      
      if (isNext && activeIndex < SECTIONS.length - 1) {
        target = activeIndex + 1;
      } else if (!isNext && activeIndex > 0) {
        target = activeIndex - 1;
      }
      
      scrollAccum.current = 0;
      
      if (target !== activeIndex) {
        commitNav(target, isNext);
      }
      return;
    }
  }, [phase, activeIndex, y, x, rotation, commitNav]);
  
  useEffect(() => {
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, [handleWheel]);
  
  const activeSection = SECTIONS[activeIndex];
  
  const behindIndex = (() => {
    if (phase === 'committing' && nextIndex !== null) return nextIndex;
    if (activeIndex < SECTIONS.length - 1) return activeIndex + 1;
    if (activeIndex > 0) return activeIndex - 1;
    return activeIndex;
  })();
  
  const behindSection = SECTIONS[behindIndex];
  
  return (
    <div
      className="fixed inset-0 w-screen h-screen overflow-hidden"
      style={{ 
        touchAction: "none",
        backgroundColor: behindSection.backgroundColor 
      }}
    >
      <div 
        className="absolute w-full h-full"
        style={{
          zIndex: 1,
          backgroundColor: behindSection.backgroundColor
        }}
      >
        <div className="flex flex-col items-center justify-center w-full h-full px-8">
          <h1 className="text-6xl font-bold mb-6" style={{ color: behindSection.textColor }}>
            {behindSection.title}
          </h1>
          <p className="text-xl text-center max-w-2xl" style={{ color: behindSection.textColor }}>
            {behindSection.description}
          </p>
        </div>
      </div>
      
      <motion.div
        key={`section-${activeIndex}`}
        layout={false}
        className="absolute w-full h-full"
        drag={phase !== 'committing' && phase !== 'settling' ? "y" : false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragStart={() => setPhase('dragging')}
        onDragEnd={handleDragEnd}
        style={{
          y,
          x: combinedX,
          rotate: combinedRotation,
          backgroundColor: activeSection.backgroundColor,
          zIndex: 2
        }}
      >
        <div className="flex flex-col items-center justify-center w-full h-full px-8">
          <h1 className="text-6xl font-bold mb-6" style={{ color: activeSection.textColor }}>
            {activeSection.title}
          </h1>
          <p className="text-xl text-center max-w-2xl" style={{ color: activeSection.textColor }}>
            {activeSection.description}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
