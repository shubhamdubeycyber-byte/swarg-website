import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  "philosophy",
  "architecture",
  "living",
  "surroundings",
  "experience",
  "contact",
];

export function initializeAnimations() {
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");

  if (!header || !hero) return () => {};

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const sections = SECTION_IDS
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navLinks = Array.from(
    document.querySelectorAll(".primary-navigation a[href^='#'], .header-contact")
  );

  const counter = document.querySelector(".scroll-counter");
  const split = [];
  document.querySelectorAll(".display-heading[data-reveal], .contact-title[data-reveal]").forEach((el) => {
    split.push({ el, html: el.innerHTML });
    el.innerHTML = el.innerHTML
      .split(/<br\s*\/?>/i)
      .map((line) => `<span class="ln"><span>${line.trim()}</span></span>`)
      .join("");
    el.dataset.split = "1";
    el.removeAttribute("data-reveal");
  });

  const pageImages = Array.from(document.querySelectorAll("main img"));
  let lenis = null;
  let refreshFrame = null;
  let currentScroll = window.scrollY;

  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const active = Boolean(sectionId) && link.getAttribute("href") === `#${sectionId}`;
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateScrollUI = (scrollY) => {
    currentScroll = scrollY;
    header.classList.toggle("is-scrolled", scrollY > Math.max(80, hero.offsetHeight * 0.55));

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0
      ? Math.min(1, Math.max(0, scrollY / maxScroll))
      : 0;

    if (counter) counter.textContent = String(Math.round(progress * 99)).padStart(2, "0");
    document.documentElement.style.setProperty(
      "--scroll-progress",
      progress.toString()
    );
  };

  const handleScrollTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };
  window.addEventListener("swarg:scroll-top", handleScrollTop);
  const handleMenuOpen = () => lenis?.stop();
  const handleMenuClose = () => lenis?.start();

  window.addEventListener("swarg:menu-open", handleMenuOpen);
  window.addEventListener("swarg:menu-close", handleMenuClose);

  if (!reducedMotion) {
    lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      duration: 1.15,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    });
  }

  const onLenisScroll = ({ scroll }) => {
    updateScrollUI(scroll);
    ScrollTrigger.update();
  };

  const tickLenis = (time) => {
    lenis?.raf(time * 1000);
  };

  const onNativeScroll = () => updateScrollUI(window.scrollY);

  if (lenis) {
    lenis.on("scroll", onLenisScroll);
    gsap.ticker.add(tickLenis);
  } else {
    window.addEventListener("scroll", onNativeScroll, { passive: true });
  }

  updateScrollUI(currentScroll);

  let observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) setActiveLink(visible.target.id);
      },
      {
        rootMargin: "-42% 0px -42% 0px",
        threshold: [0, 0.2, 0.4, 0.6, 0.8, 1],
      }
    );
    sections.forEach((section) => observer.observe(section));
  }

  const context = gsap.context(() => {
    if (reducedMotion) return;

    const introTimeline = gsap.timeline({
      defaults: { ease: "power3.out" },
    });

    introTimeline
      .from(".site-header", {
        y: -24,
        autoAlpha: 0,
        duration: 0.8,
      })
      .from(
        ".hero-eyebrow",
        { y: 18, autoAlpha: 0, duration: 0.7 },
        "-=0.35"
      )
      .from(
        ".hero-title",
        { y: 55, autoAlpha: 0, duration: 1.05 },
        "-=0.35"
      )
      .from(
        ".hero-bottom",
        { y: 22, autoAlpha: 0, duration: 0.75 },
        "-=0.5"
      );

    // HERO: sticky stage, text lifts fast, image trails then zooms 2x
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".hero-scroll", start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      })
      .to(".hero-content", { y: () => -window.innerHeight * 0.95, duration: 0.6 }, 0)
      .to(".hero-topline, .hero-footerline, .hero-side-note", { autoAlpha: 0, duration: 0.3 }, 0)
      .to(".hero-media", { y: () => -window.innerHeight * 0.6, duration: 0.6 }, 0)
      .fromTo(".hero-image", { scale: 1, transformOrigin: "50% 75%" }, { scale: 2, duration: 0.6 }, 0.4);

    // HEADINGS: masked line rise, scrubbed
    gsap.utils.toArray(".ln > span").forEach((line) => {
      gsap.from(line, {
        yPercent: 110,
        ease: "none",
        scrollTrigger: { trigger: line.parentElement, start: "top 95%", end: "top 65%", scrub: 0.5 },
      });
    });

    // SURROUNDINGS: slow background zoom
    gsap.fromTo(".surroundings-image img", { scale: 1 }, {
      scale: 1.3, ease: "none",
      scrollTrigger: { trigger: ".surroundings", start: "top bottom", end: "bottom top", scrub: 0.25 },
    });

    // ARCHITECTURE: framed image grows to full width
    gsap.fromTo(".architecture-figure", { clipPath: "inset(22% 30% 22% 30%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", ease: "none",
      scrollTrigger: { trigger: ".architecture-figure", start: "top 90%", end: "top 20%", scrub: 0.5 },
    });

    // NOTES: sticky stack, each note rises over the last
    const notes = gsap.utils.toArray(".architecture-note");
    const stack = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".notes-scroll", start: "top top", end: "bottom bottom", scrub: true },
    });
    notes.forEach((note, i) => {
      if (i) stack.fromTo(note, { yPercent: 100 }, { yPercent: 0, duration: 1 }, i - 1);
      stack.fromTo(note.querySelector(".note-img img"), { yPercent: -12 }, { yPercent: 0, duration: 1 }, Math.max(i - 1, 0));
    });
    stack.to({}, { duration: 1 }, notes.length - 1);

    // SURROUNDINGS: floating insets drift at different speeds
    [[".inset-a", 14], [".inset-b", -22]].forEach(([sel, y]) => {
      gsap.fromTo(sel, { yPercent: -y }, {
        yPercent: y, ease: "none",
        scrollTrigger: { trigger: ".surroundings", start: "top bottom", end: "bottom top", scrub: 0.5 },
      });
    });

    // LIVING: circle mask expands over the pinned notes screen
    gsap.fromTo(".living", { clipPath: "circle(0vmax at 50% 0vh)" }, {
      clipPath: "circle(150vmax at 50% 100vh)", ease: "none",
      scrollTrigger: { trigger: ".living", start: "top bottom", end: "top top", scrub: true },
    });

    gsap.utils.toArray("[data-reveal]:not([data-split])").forEach((element) => {
      gsap.from(element, {
        y: 34,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          once: true,
        },
      });
    });

    gsap.utils.toArray(".image-reveal:not(.architecture-figure)").forEach((element) => {
      const image = element.querySelector("img");
      if (!image) return;

      gsap.fromTo(
        element,
        { clipPath: "inset(0 0 12% 0)" },
        {
          clipPath: "inset(0 0 0% 0)",
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 84%",
            once: true,
          },
        }
      );

      if (window.matchMedia("(min-width: 821px)").matches) {
        gsap.fromTo(image, { yPercent: -8, scale: 1.18 }, {
          yPercent: 8,
          scale: 1.18,
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    });

    gsap.from(".contact-form, .contact-success", {
      y: 28,
      autoAlpha: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".contact-layout",
        start: "top 82%",
        once: true,
      },
    });
  }, document.body);

  const refresh = () => {
    ScrollTrigger.refresh();
    updateScrollUI(lenis ? lenis.scroll : window.scrollY);
  };

  const pendingImages = pageImages.filter((image) => !image.complete);
  pendingImages.forEach((image) => {
    image.addEventListener("load", refresh, { once: true });
    image.addEventListener("error", refresh, { once: true });
  });

  window.addEventListener("load", refresh);
  window.addEventListener("resize", refresh, { passive: true });
  refreshFrame = requestAnimationFrame(refresh);

  return () => {
    context.revert();
    observer?.disconnect();

    window.removeEventListener("swarg:scroll-top", handleScrollTop);
    window.removeEventListener("swarg:menu-open", handleMenuOpen);
    window.removeEventListener("swarg:menu-close", handleMenuClose);
    window.removeEventListener("load", refresh);
    window.removeEventListener("resize", refresh);
    window.removeEventListener("scroll", onNativeScroll);

    if (refreshFrame !== null) cancelAnimationFrame(refreshFrame);

    pendingImages.forEach((image) => {
      image.removeEventListener("load", refresh);
      image.removeEventListener("error", refresh);
    });

    if (lenis) {
      lenis.off("scroll", onLenisScroll);
      gsap.ticker.remove(tickLenis);
      lenis.destroy();
    }

    split.forEach(({ el, html }) => {
      el.innerHTML = html;
      el.removeAttribute("data-split");
      el.setAttribute("data-reveal", "");
    });
    header.classList.remove("is-scrolled");
    document.documentElement.style.removeProperty("--scroll-progress");
  };
}
