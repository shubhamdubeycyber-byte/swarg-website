import "./App.css";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  Leaf,
  Menu,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { FORM_ENDPOINT, CONTACT_EMAIL, FORM_MODE } from "./config";
import { initializeAnimations } from "./animations/scrollAnimations";
import { IMG } from "./images";

function Photo({ img, alt = "", ...rest }) {
  return (
    <img
      src={img.src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = img.fb;
        e.currentTarget.style.objectPosition = img.pos;
      }}
      {...rest}
    />
  );
}

const HIGHLIGHTS = [
  { icon: Leaf, title: "Rooted in nature", text: "Landscape is designed in, not added on — greenery frames every view." },
  { icon: Sun, title: "Shaped by light", text: "Openings follow the sun so each day moves through the rooms." },
  { icon: Home, title: "Honest materials", text: "Warm stone, timber and texture chosen to age with grace." },
  { icon: Compass, title: "Considered planning", text: "Proportion and flow that give every space room to breathe." },
  { icon: ShieldCheck, title: "Privacy & calm", text: "A quiet setting where the outside world stays a little further away." },
  { icon: Sparkles, title: "Finished with care", text: "Detail at every scale, from the facade to the handle in your hand." },
];

const GALLERY = [
  { img: IMG.hero, alt: "The residence set within its tropical landscape", caption: "THE RESIDENCE" },
  { img: IMG.g1, alt: "Open kitchen with natural materials", caption: "KITCHEN" },
  { img: IMG.interior, alt: "Calm interior with natural materials", caption: "INTERIORS" },
  { img: IMG.facade, alt: "Sculptural facade in warm natural stone", caption: "FACADE" },
  { img: IMG.g2, alt: "Quiet bedroom with soft daylight", caption: "BEDROOM" },
  { img: IMG.g3, alt: "Terrace at dusk", caption: "TERRACE" },
  { img: IMG.s1, alt: "The residence from the garden", caption: "GARDEN" },
  { img: IMG.s2, alt: "Landscape and architecture together", caption: "SURROUNDINGS" },
];

const navigation = [
  { label: "THE VISION", href: "#philosophy" },
  { label: "ARCHITECTURE", href: "#architecture" },
  { label: "LIVING", href: "#living" },
  { label: "SURROUNDINGS", href: "#surroundings" },
  { label: "GALLERY", href: "#gallery" },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formSending, setFormSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [lightbox, setLightbox] = useState(null);
  const menuToggleRef = useRef(null);

  useEffect(() => initializeAnimations(), []);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    root.classList.toggle("swarg-menu-open", menuOpen);
    body.classList.toggle("swarg-menu-open", menuOpen);
    window.dispatchEvent(
      new Event(menuOpen ? "swarg:menu-open" : "swarg:menu-close")
    );

    return () => {
      root.classList.remove("swarg-menu-open");
      body.classList.remove("swarg-menu-open");
      if (menuOpen) {
        window.dispatchEvent(new Event("swarg:menu-close"));
      }
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [menuOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 820) setMenuOpen(false);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  // Logo / "back to the beginning": always land at the very top of the home page.
  const goHome = (event) => {
    event.preventDefault();
    setMenuOpen(false);
    setLightbox(null);
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.dispatchEvent(new Event("swarg:scroll-top"));
  };

  useEffect(() => {
    if (lightbox === null) return undefined;
    const root = document.documentElement;
    root.classList.add("swarg-menu-open");
    document.body.classList.add("swarg-menu-open");
    window.dispatchEvent(new Event("swarg:menu-open"));

    const handleKey = (event) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") setLightbox((i) => (i + 1) % GALLERY.length);
      if (event.key === "ArrowLeft") setLightbox((i) => (i - 1 + GALLERY.length) % GALLERY.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      root.classList.remove("swarg-menu-open");
      document.body.classList.remove("swarg-menu-open");
      window.dispatchEvent(new Event("swarg:menu-close"));
    };
  }, [lightbox]);

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setFormError("");

    if (FORM_MODE === "endpoint") {
      setFormSending(true);
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("bad status");
        setFormSubmitted(true);
      } catch {
        setFormError("We couldn't send your enquiry just now. Please try again in a moment.");
      } finally {
        setFormSending(false);
      }
      return;
    }

    if (FORM_MODE === "mailto") {
      const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\nInterest: ${data.interest}\n\n${data.message}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("SWARG enquiry — " + data.name)}&body=${encodeURIComponent(body)}`;
    }
    setFormSubmitted(true);
  };

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress-bar" />
      </div>

      <div className="scroll-counter" aria-hidden="true">00</div>

      <header className="site-header">
        <a
          className="brand"
          href="#home"
          aria-label="SWARG — back to top"
          onClick={goHome}
        >
          <span className="brand-name">SWARG</span>
          <span className="brand-mark" aria-hidden="true">®</span>
        </a>

        <nav
          id="primary-navigation"
          className={`primary-navigation ${menuOpen ? "is-open" : ""}`}
          aria-label="Primary navigation"
        >
          {navigation.map((item, index) => (
            <a
              key={item.href}
              href={item.href}
              onClick={closeMenu}
            >
              <span className="nav-index">0{index + 1}</span>
              {item.label}
            </a>
          ))}
          <a className="mobile-nav-contact" href="#contact" onClick={closeMenu}>
            BEGIN A CONVERSATION <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </nav>

        <a className="header-contact" href="#contact">
          <span>PRIVATE ENQUIRIES</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>

        <button
          ref={menuToggleRef}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <main id="main-content">
        <div className="hero-scroll">
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="hero-media">
            <img
              className="hero-image"
              src="/images/architecture-detail.webp"
              alt="SWARG's contemporary villa set within a tropical landscape"
              width="2048"
              height="877"
              fetchPriority="high"
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="hero-shade" aria-hidden="true" />

          <div className="hero-topline">
            <span>PRIVATE RESIDENCES</span>
            <span>AN EXPRESSION OF PLACE</span>
          </div>

          <div className="hero-content">
            <p className="eyebrow hero-eyebrow">
              <span className="eyebrow-line" />
              A PLACE TO BELONG
            </p>
            <h1 className="hero-title" id="hero-title">
              A world
              <br />
              <em>apart.</em>
            </h1>
            <div className="hero-bottom">
              <p className="hero-intro">
                A quieter kind of luxury.
                <br />
                A life shaped by nature, light and space.
              </p>
              <a className="round-link" href="#philosophy" aria-label="Discover the SWARG vision">
                <span>DISCOVER</span>
                <span className="round-link-icon">
                  <ArrowDown size={17} aria-hidden="true" />
                </span>
              </a>
            </div>
          </div>

          <div className="hero-footerline">
            <span>ARCHITECTURE · NATURE · LIVING</span>
            <span>01 / 06</span>
          </div>
          <span className="hero-side-note" aria-hidden="true">DESIGNED TO FEEL DIFFERENT</span>
        </section>
        </div>

        <section className="intro section-shell" id="philosophy" aria-labelledby="intro-title">
          <div className="section-meta" data-reveal>
            <span className="section-number">01</span>
            <span className="section-meta-line" />
            <span>THE SWARG VISION</span>
          </div>

          <div className="intro-layout">
            <div className="intro-heading">
              <p className="eyebrow eyebrow-dark" data-reveal>MORE THAN A RESIDENCE</p>
              <h2 className="display-heading" id="intro-title" data-reveal>
                Space to
                <br />
                <em>be yourself.</em>
              </h2>
            </div>
            <div className="intro-copy" data-reveal>
              <span className="copy-ornament" aria-hidden="true">✳</span>
              <p>
                We believe a home should offer more than a place to stay.
                It should bring you closer to what matters — a sense of calm,
                a connection to nature and room for life to unfold.
              </p>
              <a className="text-link" href="#architecture">
                OUR APPROACH <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          <figure className="intro-figure image-reveal">
            <Photo img={IMG.intro} alt="Residence set within its landscape" />
          </figure>

          <div className="intro-bottomline">
            <span>AN INVITATION TO SLOW DOWN</span>
            <span>SWARG® — PRIVATE RESIDENCES</span>
          </div>
        </section>

        <section className="architecture section-shell" id="architecture" aria-labelledby="architecture-title">
          <div className="section-meta" data-reveal>
            <span className="section-number">02</span>
            <span className="section-meta-line" />
            <span>THE ARCHITECTURE</span>
          </div>

          <div className="architecture-intro">
            <h2 className="display-heading" id="architecture-title" data-reveal>
              Form follows
              <br />
              <em>feeling.</em>
            </h2>
            <div className="architecture-lead" data-reveal>
              <p className="eyebrow eyebrow-dark">A STUDY IN BALANCE</p>
              <p>
                Honest materials, considered proportions and the changing
                character of natural light. Every detail has a reason to be here.
              </p>
            </div>
          </div>

          <figure className="architecture-figure image-reveal" data-reveal>
            <img
              src="/images/residence-exterior.webp"
              alt="Close view of a sculptural architectural façade in warm natural stone"
              width="1728"
              height="2048"
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <span>01 / MATERIALITY</span>
              <span>TEXTURE · LIGHT · FORM</span>
            </figcaption>
          </figure>

          <div className="notes-scroll"><div className="notes-screen"><div className="architecture-notes">
            <div className="architecture-note">
              <div className="note-img" aria-hidden="true"><Photo img={IMG.noteForm} /></div>
              <span>01 — FORM</span>
              <h3>Quiet geometry.</h3>
              <p>Clean lines and thoughtful proportions create a natural sense of harmony.</p>
            </div>
            <div className="architecture-note">
              <div className="note-img" aria-hidden="true"><Photo img={IMG.noteMaterial} /></div>
              <span>02 — MATERIAL</span>
              <h3>Honest surfaces.</h3>
              <p>Warm textures bring depth, character and a connection to the earth.</p>
            </div>
            <div className="architecture-note">
              <div className="note-img" aria-hidden="true"><Photo img={IMG.noteLight} /></div>
              <span>03 — LIGHT</span>
              <h3>Light, given room.</h3>
              <p>Openings frame the day and let the outside become part of the inside.</p>
            </div>
          </div></div></div>
        </section>

        <section className="living section-shell" id="living" aria-labelledby="living-title">
          <div className="section-meta" data-reveal>
            <span className="section-number">03</span>
            <span className="section-meta-line" />
            <span>THE LIVING EXPERIENCE</span>
          </div>

          <div className="living-heading">
            <h2 className="display-heading" id="living-title" data-reveal>
              Made for
              <br />
              <em>the moments between.</em>
            </h2>
            <p data-reveal>
              Slow mornings. Open doors. Long conversations. Spaces that make
              everyday living feel a little more meaningful.
            </p>
          </div>

          <div className="living-grid">
            <figure className="living-main-image image-reveal" data-reveal>
              <img
                src="/images/architecture-detail.webp"
                alt="Contemporary SWARG residence framed by tropical planting"
                width="2048"
                height="877"
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <span>THE ART OF ARRIVING</span>
                <span>01 / EXTERIOR</span>
              </figcaption>
            </figure>

            <div className="living-aside">
              <figure className="living-interior image-reveal" data-reveal>
                <Photo img={IMG.interior} alt="Calm contemporary residence interior with natural materials" />
                <figcaption>02 / INTERIORS</figcaption>
              </figure>
              <div className="living-aside-copy" data-reveal>
                <span className="eyebrow eyebrow-dark">ROOM TO BREATHE</span>
                <h3>Comfort, without excess.</h3>
                <p>
                  Natural textures, open spaces and a softer relationship
                  between indoors and out.
                </p>
              </div>
            </div>
          </div>

          <div className="living-gallery">
            <figure className="image-reveal"><Photo img={IMG.g1} alt="Open kitchen with natural materials" /></figure>
            <figure className="image-reveal"><Photo img={IMG.g2} alt="Quiet bedroom with soft daylight" /></figure>
            <figure className="image-reveal"><Photo img={IMG.g3} alt="Residence terrace at dusk" /></figure>
          </div>

          <div className="living-caption">
            <span>SPACES MADE FOR LIVING</span>
            <span>03 / 06</span>
          </div>
        </section>

        <section className="surroundings" id="surroundings" aria-labelledby="surroundings-title">
          <div className="surroundings-image" aria-hidden="true">
            <img
              src="/images/architecture-detail.webp"
              alt=""
              width="2048"
              height="877"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="surroundings-overlay" aria-hidden="true" />
          <div className="surroundings-inset inset-a" aria-hidden="true"><Photo img={IMG.s1} /></div>
          <div className="surroundings-inset inset-b" aria-hidden="true"><Photo img={IMG.s2} /></div>
          <div className="surroundings-content">
            <div className="section-meta section-meta-light" data-reveal>
              <span className="section-number">04</span>
              <span className="section-meta-line" />
              <span>THE SURROUNDINGS</span>
            </div>
            <p className="eyebrow" data-reveal>ROOTED IN ITS SETTING</p>
            <h2 className="display-heading" id="surroundings-title" data-reveal>
              Nature is
              <br />
              <em>part of the plan.</em>
            </h2>
            <p className="surroundings-copy" data-reveal>
              A home feels different when the landscape is not just a view,
              but part of the way you live.
            </p>
            <div className="surroundings-bottom">
              <span>LAND · LIGHT · LANDSCAPE</span>
              <span>04 / 06</span>
            </div>
          </div>
        </section>

        <section className="experience section-shell" id="experience" aria-labelledby="experience-title">
          <div className="section-meta" data-reveal>
            <span className="section-number">05</span>
            <span className="section-meta-line" />
            <span>A NEW PERSPECTIVE</span>
          </div>

          <div className="experience-layout">
            <div className="experience-copy">
              <p className="eyebrow eyebrow-dark" data-reveal>THE SWARG RESIDENCE</p>
              <h2 className="display-heading" id="experience-title" data-reveal>
                See it
                <br />
                <em>differently.</em>
              </h2>
              <p data-reveal>
                We are shaping a more immersive way to discover the residence.
                A closer look at the spaces, the materials and the details that
                make SWARG feel like its own world.
              </p>
              <span className="experience-status" data-reveal>
                <span className="status-dot" />
                IMMERSIVE EXPLORATION — IN DEVELOPMENT
              </span>
            </div>

            <div className="experience-visual" data-reveal>
              <img
                src="/images/architecture-detail.webp"
                alt="Architectural preview of the SWARG residence"
                width="2048"
                height="877"
                loading="lazy"
                decoding="async"
              />
              <div className="experience-visual-overlay">
                <span>SWARG®</span>
                <span>ANOTHER WAY TO EXPERIENCE HOME</span>
              </div>
              <span className="experience-orbit" aria-hidden="true">05</span>
            </div>
          </div>
        </section>

        <section className="highlights section-shell" id="highlights" aria-labelledby="highlights-title">
          <div className="section-meta" data-reveal>
            <span className="section-number">·</span>
            <span className="section-meta-line" />
            <span>AT A GLANCE</span>
          </div>
          <h2 className="display-heading" id="highlights-title" data-reveal>
            Quiet details,
            <br />
            <em>carefully made.</em>
          </h2>
          <ul className="highlight-grid">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li className="highlight-item" key={title} data-reveal>
                <Icon size={26} strokeWidth={1.2} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="gallery section-shell" id="gallery" aria-labelledby="gallery-title">
          <div className="section-meta" data-reveal>
            <span className="section-number">·</span>
            <span className="section-meta-line" />
            <span>THE GALLERY</span>
          </div>
          <h2 className="display-heading" id="gallery-title" data-reveal>
            A closer
            <br />
            <em>look.</em>
          </h2>
          <div className="gallery-grid">
            {GALLERY.map((item, i) => (
              <button
                key={item.caption}
                type="button"
                className="gallery-tile"
                onClick={() => setLightbox(i)}
                aria-label={`Open image: ${item.alt}`}
              >
                <Photo img={item.img} alt={item.alt} />
                <span>{item.caption}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="contact-topline">
            <span>06 / THE INVITATION</span>
            <span>PRIVATE ENQUIRIES</span>
          </div>

          <div className="contact-layout">
            <div className="contact-copy">
              <p className="eyebrow" data-reveal>YOUR NEXT CHAPTER</p>
              <h2 className="contact-title" id="contact-title" data-reveal>
                Let life
                <br />
                <em>happen here.</em>
              </h2>
              <p className="contact-description" data-reveal>
                Some places are best understood in person. Tell us what you
                would like to discover and begin a conversation with SWARG.
              </p>
              <div className="contact-signoff" data-reveal>
                <span>SWARG®</span>
                <span>AN EXPRESSION OF PLACE</span>
              </div>
            </div>

            {formSubmitted ? (
              <div className="contact-success" role="status" aria-live="polite">
                <span className="eyebrow">THANK YOU</span>
                <h3>{FORM_MODE === "demo" ? "Your message is ready." : "Thank you — we'll be in touch."}</h3>
                <p>
                  {FORM_MODE === "endpoint" && "Your enquiry has been sent. A member of the SWARG team will reply personally."}
                  {FORM_MODE === "mailto" && "Your email app should now be open with your enquiry — just press send."}
                  {FORM_MODE === "demo" && "This demonstration form has validated your details, but it is not connected to an email service yet."}
                </p>
                <button
                  className="contact-submit"
                  type="button"
                  onClick={() => setFormSubmitted(false)}
                >
                  SEND ANOTHER ENQUIRY <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="form-heading">
                  <span>START A CONVERSATION</span>
                  <span>WE'D LOVE TO HEAR FROM YOU</span>
                </div>

                <label className="form-field">
                  <span>YOUR NAME *</span>
                  <input
                    type="text"
                    name="name"
                    placeholder="Your name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>

                <div className="form-row">
                  <label className="form-field">
                    <span>EMAIL ADDRESS *</span>
                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </label>
                  <label className="form-field">
                    <span>PHONE NUMBER</span>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="+91"
                      autoComplete="tel"
                      inputMode="tel"
                      maxLength={25}
                    />
                  </label>
                </div>

                <label className="form-field">
                  <span>WHAT WOULD YOU LIKE TO DISCOVER? *</span>
                  <select name="interest" defaultValue="" required>
                    <option value="" disabled>Select an enquiry</option>
                    <option value="residence">The residence</option>
                    <option value="visit">Arrange a private visit</option>
                    <option value="architecture">Architecture and design</option>
                    <option value="general">Something else</option>
                  </select>
                </label>

                <label className="form-field">
                  <span>A NOTE FOR US *</span>
                  <textarea
                    name="message"
                    rows={3}
                    minLength={10}
                    maxLength={1000}
                    placeholder="Tell us a little about what you have in mind..."
                    required
                  />
                </label>

                {formError && <p className="form-error" role="alert">{formError}</p>}
                <div className="form-footer">
                  <span>{FORM_MODE === "demo" ? "DEMO FORM · NOT YET CONNECTED TO EMAIL" : "YOUR DETAILS ARE USED ONLY TO REPLY"}</span>
                  <button className="contact-submit" type="submit" disabled={formSending}>
                    {formSending ? "SENDING…" : "SEND ENQUIRY"} <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="contact-bottomline">
            <span>SWARG® — PRIVATE RESIDENCES</span>
            <a href="#home" onClick={goHome}>BACK TO THE BEGINNING ↑</a>
          </div>
        </section>
      </main>

      {lightbox !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery"
          onClick={() => setLightbox(null)}
        >
          <button className="lightbox-close" type="button" aria-label="Close gallery" onClick={() => setLightbox(null)}>
            <X size={22} />
          </button>
          <button
            className="lightbox-nav prev"
            type="button"
            aria-label="Previous image"
            onClick={(e) => { e.stopPropagation(); setLightbox((i) => (i - 1 + GALLERY.length) % GALLERY.length); }}
          >
            <ChevronLeft size={26} />
          </button>
          <figure onClick={(e) => e.stopPropagation()}>
            <Photo
              img={{ ...GALLERY[lightbox].img, src: GALLERY[lightbox].img.src.replace(/w=\d+/, "w=2000") }}
              alt={GALLERY[lightbox].alt}
              loading="eager"
            />
            <figcaption>
              <span>{GALLERY[lightbox].caption}</span>
              <span>{String(lightbox + 1).padStart(2, "0")} / {String(GALLERY.length).padStart(2, "0")}</span>
            </figcaption>
          </figure>
          <button
            className="lightbox-nav next"
            type="button"
            aria-label="Next image"
            onClick={(e) => { e.stopPropagation(); setLightbox((i) => (i + 1) % GALLERY.length); }}
          >
            <ChevronRight size={26} />
          </button>
        </div>
      )}

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home" aria-label="SWARG — back to top" onClick={goHome}>
          <span className="brand-name">SWARG</span>
          <span className="brand-mark" aria-hidden="true">®</span>
        </a>
        <p>ARCHITECTURE · NATURE · LIVING</p>
        <span>© {new Date().getFullYear()} SWARG</span>
      </footer>
    </>
  );
}

export default App;
