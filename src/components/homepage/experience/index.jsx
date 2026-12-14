import { experiences } from "@/utils/data/experience";
import { calcDuration, calcTotalExperience } from "@/utils/experience-duration";
import { BsPersonWorkspace } from "react-icons/bs";
import AnimationLottie from "../../helper/AnimationLottie";
import GlowCard from "../../helper/GlowCard";
import TimelineList from "../../helper/TimelineList";
import SectionHeader from "../../helper/SectionHeader";
import { FlipTimelineCard, useLandingFlip } from "../../helper/FlipTimelineCard";
import experienceLottie from '/public/lottie/code.json';
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

function Experience() {
  const hasPresent = experiences.some(e => !e.endDate);
  const {
    containerRef,
    isRevealed,
    shouldReduceMotion,
    getCardDelay,
    getCardInteractionProps,
  } = useLandingFlip();

  // Re-render once a minute so "Present" durations stay current
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!hasPresent) return;
    const id = setInterval(() => setTick(t => t + 1), 60_000);
    return () => clearInterval(id);
  }, [hasPresent]);

  const now = new Date();
  const totalExperience = calcTotalExperience(experiences, now);

  return (
    <section
      id="experience"
      className="section-shell section-viewport relative z-50 overflow-x-hidden"
    >
      <img
        src="/section.svg"
        alt=""
        aria-hidden="true"
        width={1572}
        height={795}
        className="absolute top-0 -z-10 opacity-30 mix-blend-screen"
      />

      <SectionHeader
        title="Where I build."
        description="Roles where I've shipped generative-AI systems — from RAG pipelines and agents to production-ready applications."
      />

      <div className="section-body section-split section-split--media-first">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex justify-center lg:justify-start"
        >
          <div className="section-media lg:mx-0">
            <AnimationLottie animationPath={experienceLottie} />
          </div>
        </motion.div>

        <div ref={containerRef} className="w-full min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2a2e5a] bg-[#101123]/70 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              {hasPresent && (
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[#16f2b3] animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gray-400">
                Total Experience
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm sm:text-base">
              <span className="font-semibold tabular-nums text-[#16f2b3]">
                {totalExperience}
              </span>
              <span className="text-gray-600" aria-hidden="true">·</span>
              <span className="text-xs sm:text-sm text-gray-400 tabular-nums">
                {experiences.length} {experiences.length === 1 ? 'role' : 'roles'}
              </span>
            </div>
          </div>

          <TimelineList>
            {
              experiences.map((experience, index) => {
                const roleDuration = calcDuration(experience.startDate, experience.endDate, now);
                return (
                  <FlipTimelineCard
                    key={experience.id}
                    index={index}
                    flipDegrees={180}
                    backLabel={`Experience ${String(index + 1).padStart(2, "0")}`}
                    backTitle={experience.company}
                    isRevealed={isRevealed}
                    shouldReduceMotion={shouldReduceMotion}
                    delay={getCardDelay(index)}
                    interactionProps={getCardInteractionProps(index)}
                  >
                    <GlowCard identifier={`experience-${experience.id}`}>
                      <div className="p-3 relative glass-card rounded-xl overflow-hidden">
                        <img
                          src="/blur-23.svg"
                          alt=""
                          aria-hidden="true"
                          width={1080}
                          height={200}
                          className="absolute bottom-0 opacity-40 mix-blend-screen w-full"
                        />
                        <div className="flex min-h-[140px] items-center gap-x-4 px-3 py-6 sm:gap-x-6 sm:px-5 lg:min-h-[160px] lg:py-8">
                          <div className="shrink-0 text-violet-500 transition-transform duration-300 hover:scale-110">
                            {
                              experience.logo ? (
                                <div className="flex h-12 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#fcfdff] px-2.5 py-1.5 shadow-sm sm:h-14 sm:w-36 lg:h-16 lg:w-44">
                                  <img
                                    src={experience.logo}
                                    alt={`${experience.company} logo`}
                                    width={180}
                                    height={64}
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                              ) : (
                                <div className="flex h-12 w-28 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 sm:h-14 sm:w-36 lg:h-16 lg:w-44">
                                  <BsPersonWorkspace size={28} aria-hidden="true" />
                                </div>
                              )
                            }
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="mb-2 text-[clamp(0.78rem,1.7vw,1.15rem)] font-medium uppercase leading-tight text-white">
                              {experience.title}
                            </p>
                            <p className="text-xs sm:text-sm text-[#16f2b3]">
                              {experience.duration}
                              {roleDuration && (
                                <span className="ml-2 font-normal text-gray-400 tabular-nums">
                                  · {roleDuration}
                                </span>
                              )}
                            </p>
                            <p className="mt-1 text-lg sm:text-xl text-gray-300">{experience.company}</p>
                          </div>
                        </div>
                      </div>
                    </GlowCard>
                  </FlipTimelineCard>
                );
              })
            }
          </TimelineList>
        </div>
      </div>
    </section>
  );
}

export default Experience;
