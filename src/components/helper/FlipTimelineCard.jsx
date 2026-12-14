import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { EASE_PREMIUM } from "@/utils/motion";

const LANDING_SETTLE_MS = 150;
const DEFAULT_FLIP_WAIT_MS = 3000;
const EASE_SPIN_360 = [0.35, 0.1, 0.25, 1];

const FLIP_180_VARIANTS = {
  hidden: { rotateY: 180, scale: 0.94 },
  revealed: { rotateY: 0, scale: 1 },
};

const FLIP_360_VARIANTS = {
  hidden: { rotateY: 0, scale: 1 },
  revealed: {
    rotateY: 360,
    scale: [1, 0.94, 1],
  },
};

/**
 * Coordinates scroll-landing + 3s delayed flip + immediate flip on cursor interaction,
 * resetting whenever the user scrolls completely out of the section so the effect replays on return.
 */
export function useLandingFlip({
  waitMs = DEFAULT_FLIP_WAIT_MS,
  settleMs = LANDING_SETTLE_MS,
  amount = 0.3,
  exitAmount = 0.02,
} = {}) {
  const containerRef = useRef(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(containerRef, { once: false, amount });
  const isSectionVisible = useInView(containerRef, { once: false, amount: exitAmount });
  const [hasLanded, setHasLanded] = useState(false);
  const [hasFlipped, setHasFlipped] = useState(shouldReduceMotion);
  const [triggerIndex, setTriggerIndex] = useState(null);

  // Reset only once the card stack has completely left the viewport so returning replays the effect
  useEffect(() => {
    if (shouldReduceMotion) return;
    if (!isSectionVisible) {
      setHasLanded(false);
      setHasFlipped(false);
      setTriggerIndex(null);
    }
  }, [isSectionVisible, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) {
      setHasFlipped(true);
      setHasLanded(true);
      return;
    }

    if (hasFlipped) return;

    if (!isInView) {
      setHasLanded(false);
      return;
    }

    let settleTimer = null;
    let flipTimer = null;

    const startFlipCountdown = () => {
      if (flipTimer !== null) return;
      window.removeEventListener("scroll", scheduleAfterScrollSettles);
      setHasLanded(true);
      flipTimer = window.setTimeout(() => {
        setTriggerIndex(null);
        setHasFlipped(true);
      }, waitMs);
    };

    const scheduleAfterScrollSettles = () => {
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
      }
      settleTimer = window.setTimeout(() => {
        settleTimer = null;
        startFlipCountdown();
      }, settleMs);
    };

    scheduleAfterScrollSettles();
    window.addEventListener("scroll", scheduleAfterScrollSettles, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleAfterScrollSettles);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (flipTimer !== null) window.clearTimeout(flipTimer);
    };
  }, [isInView, hasFlipped, shouldReduceMotion, waitMs, settleMs]);

  const triggerImmediateFlip = useCallback(
    (index) => {
      if (shouldReduceMotion || hasFlipped || !hasLanded) return;
      setTriggerIndex(index);
      setHasFlipped(true);
    },
    [shouldReduceMotion, hasFlipped, hasLanded]
  );

  const isRevealed = shouldReduceMotion || hasFlipped;

  const getCardDelay = useCallback(
    (index) => {
      if (shouldReduceMotion || !isRevealed) return 0;
      if (triggerIndex !== null) {
        return Math.abs(index - triggerIndex) * 0.1;
      }
      return index * 0.16;
    },
    [shouldReduceMotion, isRevealed, triggerIndex]
  );

  const getCardInteractionProps = useCallback(
    (index) => ({
      onPointerMove: () => {
        if (hasLanded && !hasFlipped) {
          triggerImmediateFlip(index);
        }
      },
      onPointerEnter: () => {
        if (hasLanded && !hasFlipped) {
          triggerImmediateFlip(index);
        }
      },
      onFocusCapture: () => {
        if (hasLanded && !hasFlipped) {
          triggerImmediateFlip(index);
        }
      },
    }),
    [hasLanded, hasFlipped, triggerImmediateFlip]
  );

  return {
    containerRef,
    isRevealed,
    shouldReduceMotion,
    getCardDelay,
    getCardInteractionProps,
  };
}

/**
 * Shared 3D flip wrapper for timeline cards supporting 180° reveal or 360° spin,
 * followed by a post-flip sheen sweep and border glow bloom.
 */
export function FlipTimelineCard({
  index,
  flipDegrees = 180,
  backLabel,
  backTitle,
  isRevealed,
  shouldReduceMotion,
  delay = 0,
  interactionProps,
  children,
}) {
  const [hasSettled, setHasSettled] = useState(shouldReduceMotion);
  const is360 = flipDegrees === 360;

  useEffect(() => {
    if (shouldReduceMotion) {
      setHasSettled(true);
      return;
    }
    if (!isRevealed) {
      setHasSettled(false);
    }
  }, [isRevealed, shouldReduceMotion]);

  const variants = is360 ? FLIP_360_VARIANTS : FLIP_180_VARIANTS;
  const duration = is360 ? 0.95 : 0.78;
  const cardDelay = isRevealed ? delay : 0;

  const transition =
    shouldReduceMotion || !isRevealed
      ? { duration: 0 }
      : is360
      ? {
          duration,
          delay: cardDelay,
          ease: EASE_SPIN_360,
          scale: {
            duration,
            delay: cardDelay,
            times: [0, 0.4, 1],
            ease: ["easeOut", "easeIn"],
          },
        }
      : {
          duration,
          delay: cardDelay,
          ease: EASE_PREMIUM,
        };

  // In 360° mode, keep the front face flat before and after the spin so GlowCard stays crisp
  const isFlat = hasSettled || (is360 && !isRevealed);
  const frontPointerLocked = !is360 && !isRevealed && !shouldReduceMotion;

  return (
    <div className="timeline-item timeline-item--flip">
      <span className="timeline-node" aria-hidden="true"></span>
      <div className="card-flip-stage" {...interactionProps}>
        <motion.div
          variants={variants}
          initial={shouldReduceMotion ? false : "hidden"}
          animate={isRevealed ? "revealed" : "hidden"}
          transition={transition}
          onAnimationComplete={(definition) => {
            if (definition === "revealed" && isRevealed) {
              setHasSettled(true);
            }
          }}
          className={`card-flip-inner ${isFlat ? "is-settled" : ""} ${
            hasSettled && isRevealed ? "is-post-flip-active" : ""
          }`}
        >
          {/* Decorative back face shown before (180°) or mid-spin (360°) */}
          <div
            aria-hidden="true"
            className="card-flip-face card-flip-face--back rounded-xl border border-[#2a2e5a] bg-[#101123] p-3"
          >
            <div className="relative flex h-full w-full items-center justify-between gap-4 overflow-hidden rounded-xl glass-card px-5 py-6">
              <img
                src="/blur-23.svg"
                alt=""
                aria-hidden="true"
                width={1080}
                height={200}
                className="absolute bottom-0 left-0 opacity-30 mix-blend-screen w-full"
              />
              <div className="relative flex items-center gap-3 shrink-0">
                <span className="h-2.5 w-2.5 rounded-full bg-[#16f2b3]/80 shadow-[0_0_12px_rgba(22,242,179,0.55)]" />
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#16f2b3]">
                  {backLabel}
                </span>
              </div>
              <span className="relative truncate text-right text-xs font-medium uppercase tracking-[0.18em] text-gray-400">
                {backTitle}
              </span>
            </div>
          </div>

          <div
            className={`card-flip-face card-flip-face--front ${
              frontPointerLocked ? "pointer-events-none" : ""
            }`}
          >
            {children}
            <span className="card-flip-sheen" aria-hidden="true" />
            <span className="card-flip-border" aria-hidden="true" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
