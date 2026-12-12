"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

export function TierUpModal({
  newTier,
  points,
  onClose,
}: {
  newTier: string;
  points: number;
  onClose: () => void;
}) {
  const [animatedPoints, setAnimatedPoints] = useState(0);
  const isGold = newTier === "gold";
  const prevPoints = Math.max(0, points - 100);

  useEffect(() => {
    const duration = 1500;
    const startTime = Date.now();

    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedPoints(Math.round(prevPoints + (points - prevPoints) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, [points, prevPoints]);

  // F6: Gold — screen turns from black to gold with black text
  if (isGold) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center animate-fade-in">
        <div className="absolute inset-0 bg-nd-gold" />
        <div className="relative w-full max-w-sm mx-4 text-center text-nd-void">
          <div className="flex justify-center mb-4">
            <Star className="w-10 h-10 text-nd-void/30" fill="currentColor" />
          </div>

          <h1 className="nd-display text-6xl mb-2">
            ★ GOLD ★
          </h1>
          <p className="text-lg opacity-70 mb-2">
            {prevPoints} → {points} points
          </p>
          <p className="text-base opacity-60 mb-8 italic">
            &ldquo;Gold takes a season. You just got there.&rdquo;
          </p>

          <div className="nd-numeric text-7xl mb-8">
            {animatedPoints}
          </div>

          <button
            onClick={onClose}
            className="nd-btn w-full bg-nd-void text-nd-gold"
          >
            Let&apos;s go!
          </button>
        </div>
      </div>
    );
  }

  // Silver tier up
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-gradient-to-b from-[#C0C0C0] to-[#8A8A8A]" />
      <div className="relative w-full max-w-sm mx-4 text-center text-nd-void">
        <div className="flex justify-center mb-4">
          <Star className="w-10 h-10 text-nd-void/30" fill="currentColor" />
        </div>

        <h1 className="nd-display text-5xl mb-2">
          SILVER
        </h1>
        <p className="text-lg opacity-70 mb-6">You leveled up!</p>

        <div className="nd-numeric text-6xl mb-2">
          {animatedPoints}
        </div>
        <p className="text-sm opacity-60 mb-8">points</p>

        <button
          onClick={onClose}
          className="nd-btn w-full bg-nd-void text-white"
        >
          Let&apos;s go!
        </button>
      </div>
    </div>
  );
}
