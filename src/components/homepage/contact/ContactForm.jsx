import { isValidEmail } from "@/utils/check-email";
import { personalData } from "@/utils/data/personal-data";
import { EASE_PREMIUM } from "@/utils/motion";
import emailjs from "@emailjs/browser";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiX } from "react-icons/fi";
import { TbMailForward } from "react-icons/tb";
import { toast } from "react-toastify";

const OVERLAY_DURATION_MS = 3000;

function AeroplaneSvg() {
  const uid = useId();
  const bodyGradId = `plane-body-${uid}`;
  const wingGradId = `plane-wing-${uid}`;
  const coreGlowId = `plane-core-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      className="h-36 w-36 sm:h-48 sm:w-48 lg:h-56 lg:w-56 drop-shadow-[0_0_36px_rgba(22,242,179,0.85)]"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="60" y1="6" x2="60" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#a7f3d0" />
          <stop offset="100%" stopColor="#16f2b3" />
        </linearGradient>
        <linearGradient id={wingGradId} x1="12" y1="36" x2="108" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16f2b3" />
          <stop offset="50%" stopColor="#8228ec" />
          <stop offset="100%" stopColor="#f626af" />
        </linearGradient>
        <radialGradient id={coreGlowId} cx="50%" cy="85%" r="50%">
          <stop offset="0%" stopColor="#16f2b3" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#16f2b3" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Thruster / engine glow at tail */}
      <ellipse cx="60" cy="104" rx="18" ry="10" fill={`url(#${coreGlowId})`} />
      {/* Main sweeping aeroplane silhouette pointing straight up */}
      <path
        d="M60 6L69 40L110 66V77L69 64.5L67 90L82 102V110L60 103.5L38 110V102L53 90L51 64.5L10 77V66L51 40L60 6Z"
        fill={`url(#${bodyGradId})`}
      />
      {/* Shaded right-wing depth */}
      <path
        d="M60 6L69 40L110 66V77L69 64.5L67 90L82 102V110L60 103.5V6Z"
        fill={`url(#${wingGradId})`}
        opacity="0.38"
      />
      {/* Crisp center spine highlight */}
      <path d="M60 8L63 42L62 98H58L57 42L60 8Z" fill="#ffffff" opacity="0.65" />
    </svg>
  );
}

function SendFlightOverlay({ launchId, onDismiss }) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!launchId) return;
    const timer = window.setTimeout(onDismiss, OVERLAY_DURATION_MS);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [launchId, onDismiss]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {launchId && (
        <motion.div
          key={launchId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onDismiss}
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[#05070f]/88 backdrop-blur-md px-4"
        >
          {/* Ambient radial glow across screen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(22,242,179,0.16),rgba(130,40,236,0.12)_45%,transparent_75%)]"
          />

          {/* Large aeroplane launching across the full screen from bottom to top */}
          {!shouldReduceMotion && (
            <div className="pointer-events-none fixed inset-x-0 top-0 flex justify-center">
              <motion.div
                aria-hidden="true"
                initial={{ y: "105vh", opacity: 0, scale: 0.75 }}
                animate={{
                  y: ["105vh", "78vh", "8vh", "-55vh"],
                  opacity: [0, 1, 1, 0],
                  scale: [0.75, 1.12, 1.22, 0.95],
                }}
                transition={{
                  duration: 2.15,
                  times: [0, 0.14, 0.82, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col items-center"
              >
                <AeroplaneSvg />
                <div className="-mt-4 flex items-start gap-8 sm:gap-12">
                  <div className="mt-4 h-[42vh] w-[3px] rounded-full bg-gradient-to-b from-[#16f2b3]/80 via-[#8228ec]/40 to-transparent blur-[1px]" />
                  <div className="h-[65vh] w-3 rounded-full bg-gradient-to-b from-[#16f2b3] via-[#8228ec]/80 to-transparent blur-[2px]" />
                  <div className="mt-4 h-[42vh] w-[3px] rounded-full bg-gradient-to-b from-[#16f2b3]/80 via-[#8228ec]/40 to-transparent blur-[1px]" />
                </div>
              </motion.div>
            </div>
          )}

          {/* Centered confirmation message card rising behind the plane */}
          <motion.div
            role="status"
            aria-live="polite"
            onClick={(e) => e.stopPropagation()}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: "55vh", opacity: 0, scale: 0.88 }
            }
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { y: -32, opacity: 0, scale: 0.94 }
            }
            transition={{
              duration: shouldReduceMotion ? 0.25 : 0.78,
              delay: shouldReduceMotion ? 0 : 0.45,
              ease: EASE_PREMIUM,
            }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#16f2b3]/50 bg-[#0d1224]/95 p-6 sm:p-8 text-center text-white shadow-[0_0_60px_rgba(22,242,179,0.28)] backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss confirmation message"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <FiX size={18} aria-hidden="true" />
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#16f2b3]/50 bg-[#16f2b3]/15 text-[#16f2b3] shadow-[0_0_24px_rgba(22,242,179,0.35)]">
              <FiCheck size={28} aria-hidden="true" />
            </div>

            <p className="text-xl font-bold tracking-wide text-white sm:text-2xl">
              Message Sent Successfully!
            </p>
            <p className="mt-2 text-sm leading-relaxed text-gray-300 sm:text-base">
              Your message has taken flight — Ganesh will get back to you soon.
            </p>

            {!shouldReduceMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: OVERLAY_DURATION_MS / 1000, ease: "linear" }}
                className="absolute inset-x-0 bottom-0 h-1 origin-left bg-gradient-to-r from-[#16f2b3] via-[#8228ec] to-[#f626af]"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function ContactForm() {
  const [input, setInput] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [error, setError] = useState({
    email: false,
    required: false,
  });
  const [isSending, setIsSending] = useState(false);
  const [launchId, setLaunchId] = useState(null);
  const [justSent, setJustSent] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);
  const sentButtonTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (sentButtonTimerRef.current) {
        window.clearTimeout(sentButtonTimerRef.current);
      }
    };
  }, []);

  const dismissOverlay = useCallback(() => {
    setLaunchId(null);
  }, []);

  const checkRequired = (nextInput = input) => {
    if (nextInput.email.trim() && nextInput.message.trim() && nextInput.name.trim()) {
      setError((prev) => (prev.required ? { ...prev, required: false } : prev));
    }
  };

  const handleSendMail = async (e) => {
    e.preventDefault();
    if (isSending) return;

    const trimmedName = input.name.trim();
    const trimmedEmail = input.email.trim();
    const trimmedMessage = input.message.trim();
    const emailInvalid = Boolean(trimmedEmail) && !isValidEmail(trimmedEmail);

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError({ email: emailInvalid, required: true });
      if (!trimmedName) nameRef.current?.focus();
      else if (!trimmedEmail || emailInvalid) emailRef.current?.focus();
      else messageRef.current?.focus();
      return;
    }

    if (emailInvalid) {
      setError({ email: true, required: false });
      emailRef.current?.focus();
      return;
    }

    setError({ email: false, required: false });

    const serviceID = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
    const templateID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim();
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();

    if (!serviceID || !templateID || !publicKey) {
      toast.error("Email service is not configured for this build.");
      return;
    }

    setIsSending(true);
    const options = { publicKey };

    try {
      const res = await emailjs.send(
        serviceID,
        templateID,
        {
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          to_email: personalData.email,
        },
        options
      );

      if (res.status === 200) {
        setInput({ name: "", email: "", message: "" });
        setLaunchId(Date.now());
        setJustSent(true);
        if (sentButtonTimerRef.current) {
          window.clearTimeout(sentButtonTimerRef.current);
        }
        sentButtonTimerRef.current = window.setTimeout(() => {
          setJustSent(false);
        }, 2600);
      }
    } catch (err) {
      toast.error(err?.text || err?.message || "Unable to send message right now.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full text-white">
      <SendFlightOverlay launchId={launchId} onDismiss={dismissOverlay} />

      <form
        onSubmit={handleSendMail}
        noValidate
        className="flex flex-col gap-4 rounded-xl border border-white/10 p-4 lg:p-6"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="contact-name" className="text-sm text-gray-300">
            Your Name:
          </label>
          <input
            ref={nameRef}
            id="contact-name"
            name="name"
            autoComplete="name"
            className="bg-[#10172d] w-full border rounded-lg border-[#353a52] focus:border-[#16f2b3] focus:shadow-[0_0_20px_rgba(22,242,179,0.3)] ring-0 outline-0 transition-all duration-300 px-4 py-2 text-base"
            type="text"
            maxLength={100}
            required
            aria-invalid={error.required && !input.name.trim() ? "true" : undefined}
            aria-describedby={error.required ? "contact-required-error" : undefined}
            onChange={(e) => {
              const next = { ...input, name: e.target.value };
              setInput(next);
              checkRequired(next);
            }}
            onBlur={() => checkRequired()}
            value={input.name}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="contact-email" className="text-sm text-gray-300">
            Your Email:
          </label>
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            className="bg-[#10172d] w-full border rounded-lg border-[#353a52] focus:border-[#16f2b3] focus:shadow-[0_0_20px_rgba(22,242,179,0.3)] ring-0 outline-0 transition-all duration-300 px-4 py-2 text-base"
            type="email"
            maxLength={100}
            required
            value={input.email}
            aria-invalid={error.email || (error.required && !input.email.trim()) ? "true" : undefined}
            aria-describedby={
              error.email
                ? "contact-email-error"
                : error.required
                  ? "contact-required-error"
                  : undefined
            }
            onChange={(e) => {
              const val = e.target.value;
              const next = { ...input, email: val };
              setInput(next);
              checkRequired(next);
              if (error.email && isValidEmail(val.trim())) {
                setError((prev) => ({ ...prev, email: false }));
              }
            }}
            onBlur={() => {
              checkRequired();
              if (input.email.trim()) {
                setError((prev) => ({ ...prev, email: !isValidEmail(input.email.trim()) }));
              }
            }}
          />
          {error.email && (
            <p id="contact-email-error" role="alert" className="text-sm text-red-400">
              Please provide a valid email!
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="contact-message" className="text-sm text-gray-300">
            Your Message:
          </label>
          <textarea
            ref={messageRef}
            id="contact-message"
            name="message"
            className="bg-[#10172d] w-full border rounded-lg border-[#353a52] focus:border-[#16f2b3] focus:shadow-[0_0_20px_rgba(22,242,179,0.3)] ring-0 outline-0 transition-all duration-300 px-4 py-2 text-base"
            maxLength={500}
            required
            aria-invalid={error.required && !input.message.trim() ? "true" : undefined}
            aria-describedby={error.required ? "contact-required-error" : undefined}
            onChange={(e) => {
              const next = { ...input, message: e.target.value };
              setInput(next);
              checkRequired(next);
            }}
            onBlur={() => checkRequired()}
            rows={4}
            value={input.message}
          />
        </div>

        <div className="flex flex-col items-center gap-2 mt-4">
          {error.required && (
            <p id="contact-required-error" role="alert" className="text-sm text-red-400">
              Name, Email, and Message are required!
            </p>
          )}
          <button
            type="submit"
            disabled={isSending}
            className="btn-shine flex items-center gap-2 rounded-full px-8 md:px-12 py-3 text-center text-xs md:text-sm font-medium uppercase tracking-wider no-underline md:font-semibold disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span>
              {isSending ? "Sending..." : justSent ? "Sent" : "Send Message"}
            </span>
            {justSent ? (
              <FiCheck size={18} aria-hidden="true" />
            ) : (
              <TbMailForward
                className={`mt-0.5 transition-transform duration-300 ${
                  isSending ? "translate-x-0.5 -translate-y-0.5" : ""
                }`}
                size={18}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ContactForm;
