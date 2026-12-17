import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Heart,
  Mic2,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import slider1 from "../../assets/img/slider1.JPG";
import slider2 from "../../assets/img/slider2.JPG";
import slider3 from "../../assets/img/silder3.JPG";
import stories from "../../modules/blog/stories";
import "./home.css";

const AUTOPLAY_DURATION = 6500;

const slides = [
  {
    image: slider1,
    title: "Big ideas begin with",
    accent: "a voice.",
    description:
      "We help young people find the confidence to speak, the curiosity to listen, and the courage to shape what comes next.",
  },
  {
    image: slider2,
    title: "Confidence grows when",
    accent: "you speak.",
    description:
      "Build the skills to share your ideas clearly, make your case, and take part in conversations that matter.",
  },
  {
    image: slider3,
    title: "Make space for",
    accent: "every voice.",
    description:
      "Listen with curiosity, learn from different perspectives, and help create a brighter future together.",
  },
];

const focusAreas = [
  {
    number: "01",
    icon: <Mic2 aria-hidden="true" />,
    title: "Learn to speak with purpose",
    description: "Build confidence, structure ideas, and make a case that people want to hear.",
  },
  {
    number: "02",
    icon: <BookOpen aria-hidden="true" />,
    title: "Think beyond your first answer",
    description: "Explore different perspectives, ask better questions, and support ideas with evidence.",
  },
  {
    number: "03",
    icon: <Users aria-hidden="true" />,
    title: "Grow through dialogue",
    description: "Practice listening with respect and turn disagreement into a chance to learn.",
  },
];

const aboutHighlights = [
  {
    icon: <Users aria-hidden="true" />,
    title: "Youth-led",
    description: "A Cambodia-based nonprofit led entirely by Cambodian youth.",
  },
  {
    icon: <BookOpen aria-hidden="true" />,
    title: "Think critically",
    description: "Explore different perspectives and support ideas with evidence.",
  },
  {
    icon: <Mic2 aria-hidden="true" />,
    title: "Speak confidently",
    description: "Build the skills to share ideas clearly and make your case.",
  },
  {
    icon: <Heart aria-hidden="true" />,
    title: "Listen deeply",
    description: "Turn disagreement into an opportunity to understand one another.",
  },
];

const missionSteps = [
  {
    id: "empower",
    side: "left",
    color: "gold",
    icon: <Mic2 aria-hidden="true" />,
    text: "Empower young people through debate, critical thinking, and effective communication.",
  },
  {
    id: "connect",
    side: "right",
    color: "ink",
    icon: <Users aria-hidden="true" />,
    text: "Connect Cambodian students with regional and international debate platforms and trainers.",
  },
  {
    id: "give-back",
    side: "left",
    color: "red",
    icon: <Heart aria-hidden="true" />,
    text: "Give back through charity fundraising and support for underserved communities.",
  },
];

const roadmap = [
  {
    number: "01",
    title: "Discover",
    description: "Make debate easier to understand and invite more young people into the conversation.",
  },
  {
    number: "02",
    title: "Practice",
    description: "Create welcoming spaces to build research, reasoning, and public-speaking skills.",
  },
  {
    number: "03",
    title: "Connect",
    description: "Bring young people together to exchange ideas, learn from one another, and grow.",
  },
  {
    number: "04",
    title: "Lead",
    description: "Support a new generation of thoughtful voices ready to contribute to their communities.",
  },
];

const articleStories = stories.filter((story) => !story.videoUrl).slice(0, 5);
const sponsorLogos = Object.entries(
  import.meta.glob("../../assets/img/s*.png", { eager: true, import: "default" }),
)
  .sort(([firstPath], [secondPath]) => {
    const firstNumber = Number(firstPath.match(/s(\d+)\.png$/)[1]);
    const secondNumber = Number(secondPath.match(/s(\d+)\.png$/)[1]);
    return firstNumber - secondNumber;
  })
  .map(([path, image]) => ({
    image,
    number: Number(path.match(/s(\d+)\.png$/)[1]),
  }));
const sponsorRows = [0, 1, 2].map((rowIndex) => ({
  direction: rowIndex === 1 ? "left" : "right",
  logos: sponsorLogos.slice(rowIndex * 6, rowIndex * 6 + 6),
}));
const faqItems = [
  {
    question: "What is the Cambodian Debate League?",
    answer:
      "CDL is a youth-led Cambodian nonprofit that promotes thoughtful, structured debate and helps young people share ideas with confidence.",
  },
  {
    question: "Who can take part in CDL?",
    answer:
      "CDL is built around young people in Cambodia who want to think critically, speak confidently, and listen to different perspectives.",
  },
  {
    question: "Do I need debate experience to get involved?",
    answer:
      "You can start by exploring the CDL community. Our work focuses on learning and practicing research, reasoning, speaking, and listening skills.",
  },
  {
    question: "What skills can I develop through debate?",
    answer:
      "Debate helps you organize ideas, support your arguments with evidence, speak clearly, consider other viewpoints, and listen with respect.",
  },
  {
    question: "How do I join the CDL community?",
    answer:
      "Create an account through the Join CDL page to get started and take part in the community.",
  },
  {
    question: "Where can I find CDL news and opportunities?",
    answer:
      "Subscribe to CDL email updates or follow our official Facebook and Instagram pages for stories and announcements.",
  },
];

export default function Home() {

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeArticleIndex, setActiveArticleIndex] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const timerRef = useRef(null);
  const timerStartedAtRef = useRef(0);
  const remainingTimeRef = useRef(AUTOPLAY_DURATION);
  const articleTrackRef = useRef(null);
  const activeArticleIndexRef = useRef(1);
  const isPaused = isHovered || hasFocus;

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(motionPreference.matches);

    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    remainingTimeRef.current = AUTOPLAY_DURATION;
  }, [activeSlide]);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const centerActiveArticle = () => {
      if (!mobileQuery.matches) return;

      window.requestAnimationFrame(() => {
        const track = articleTrackRef.current;
        const card = track?.children[activeArticleIndexRef.current];
        if (!track || !card) return;

        const trackBounds = track.getBoundingClientRect();
        const cardBounds = card.getBoundingClientRect();
        track.scrollLeft +=
          cardBounds.left -
          trackBounds.left -
          (track.clientWidth - cardBounds.width) / 2;
      });
    };

    centerActiveArticle();
    mobileQuery.addEventListener("change", centerActiveArticle);
    return () => mobileQuery.removeEventListener("change", centerActiveArticle);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return undefined;

    timerStartedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setActiveSlide((currentSlide) => (currentSlide + 1) % slides.length);
    }, remainingTimeRef.current);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeSlide, isPaused, prefersReducedMotion]);

  const pauseAutoplay = () => {
    if (timerRef.current === null) return;

    window.clearTimeout(timerRef.current);
    timerRef.current = null;
    remainingTimeRef.current = Math.max(
      0,
      remainingTimeRef.current - (Date.now() - timerStartedAtRef.current),
    );
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setHasFocus(false);
    }
  };

  const handleArticleScroll = () => {
    const track = articleTrackRef.current;
    if (!track) return;

    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;

    Array.from(track.children).forEach((card, index) => {
      const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;
      const distance = Math.abs(trackCenter - cardCenter);

      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });

    activeArticleIndexRef.current = closestIndex;
    setActiveArticleIndex(closestIndex);
  };

  return (
    <div className="cdl-home">

      {/* Slider */}
      <div
        className={`cdl-slider${isPaused ? " cdl-slider--paused" : ""}`}
        id="cdl-hero-title"
        aria-label="Cambodian Debate League highlights"
        aria-roledescription="carousel"
        onMouseEnter={() => {
          pauseAutoplay();
          setIsHovered(true);
        }}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => {
          pauseAutoplay();
          setHasFocus(true);
        }}
        onBlurCapture={handleBlur}
      >
        {slides.map((slide, index) => (
          <div
            className={`cdl-slider__slide${activeSlide === index ? " cdl-slider__slide--active" : ""}`}
            key={slide.image}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            aria-hidden={activeSlide !== index}
          >
            <img className="cdl-slider__image" src={slide.image} alt="" />
            <div className="cdl-slider__shade" />
            <div className="cdl-slider__copy">    
              <h1>
                {slide.title} <span>{slide.accent}</span>
              </h1>
              <p className="cdl-slider__description">{slide.description}</p>
            </div>
            
          </div>
        ))}

        <div className="cdl-slider__pagination" aria-label="Choose a slide">
          {slides.map((slide, index) => (
            <button
              className={`cdl-slider__dot${activeSlide === index ? " cdl-slider__dot--active" : ""}`}
              key={slide.image}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-pressed={activeSlide === index}
              onClick={() => setActiveSlide(index)}
            >
              <span className="cdl-slider__dot-progress" />
            </button>
          ))}
        </div>
       
      </div>

      {/* Article */}
      <div className="cdl-articles" aria-labelledby="cdl-articles-title">
        <div
          className="cdl-articles__viewport"
          role="region"
          aria-label="Featured articles"
          aria-roledescription="carousel"
        >
          <div
            className="cdl-articles__grid"
            ref={articleTrackRef}
            onScroll={handleArticleScroll}
          >
            {articleStories.map((story, index) => (
              <article
                className={`cdl-article-card${activeArticleIndex === index ? " cdl-article-card--active" : Math.abs(activeArticleIndex - index) === 1 ? " cdl-article-card--adjacent" : ""}`}
                key={story.id}
              >
                <Link className="cdl-article-card__link" to={`/blog/${story.slug}`}>
                  <span className="cdl-article-card__image">
                    <img src={story.image} alt="" loading="lazy" />
                  </span>
                  <span className="cdl-article-card__category">{story.tags[0]}</span>
                  <h3>{story.title}</h3>
                  <span className="cdl-article-card__meta">
                    {story.author} <span aria-hidden="true">·</span> {story.readTime}
                  </span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
      
      {/* About us */}
      <div className="cdl-about cdl-section" id="about" aria-labelledby="about-title">
          <div className="cdl-about__heading">
           
            <h2 id="about-title">About<br />Us</h2>
          </div>
          <div className="cdl-about__content">
            <p className="cdl-about__intro">
              CDL<span style={{color:'#b52e35'}}>(Cambodian Debate League)</span> is the first Cambodia-based nonprofit and non-governmental organization led
              entirely by Cambodian youth. We are building a community where debate is more than
              winning an argument: it is a way to think clearly, understand others, and take part
              in shaping our shared future.
            </p>
            <a
              className="cdl-inline-link"
              href="#focus"
            >
              Learn more about what we do <ArrowUpRight aria-hidden="true" />
            </a>
            <div className="cdl-about__highlights">
              {aboutHighlights.map((highlight) => (
                <article className="cdl-about-highlight" key={highlight.title}>
                  <div className="cdl-about-highlight__icon">{highlight.icon}</div>
                  <h3>{highlight.title}</h3>
                  <p>{highlight.description}</p>
                </article>
              ))}
            </div>
          </div>
      </div>
       

      <div className="cdl-home__inner">
       

        <section className="cdl-mission cdl-section" id="mission" aria-labelledby="mission-title">
          <div className="cdl-section-heading">
            <p className="cdl-eyebrow">Our mission</p>
            <h2 id="mission-title">A better conversation starts with <span>all of us.</span></h2>
          </div>
          <div className="cdl-mission__body">
            <p>
              The Cambodian Debate League is a youth-led nonprofit working to promote thoughtful,
              structured debate in Cambodia. We believe young people deserve the tools and the
              space to question ideas, hear one another, and speak up with confidence.
            </p>
            <a className="cdl-inline-link" href="#focus">
              What we stand for <ArrowRight aria-hidden="true" />
            </a>
          </div>
          <div className="cdl-mission__timeline" aria-label="Our mission in action">
            {missionSteps.map((step) => (
              <article
                className={`cdl-mission__step cdl-mission__step--${step.side} cdl-mission__step--${step.color}`}
                key={step.id}
              >
                <div className="cdl-mission__card">
                  <p>{step.text}</p>
                </div>
                <div className="cdl-mission__marker" aria-hidden="true">
                  <span>{step.icon}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="cdl-focus cdl-section" id="focus" aria-labelledby="focus-title">
          <div className="cdl-section-heading cdl-section-heading--center">
            <p className="cdl-eyebrow">03 / What we do</p>
            <h2 id="focus-title">Skills for a world that needs <span>good listeners.</span></h2>
            <p className="cdl-section-heading__sub">
              Debate is the starting point. The confidence, curiosity, and connection last much longer.
            </p>
          </div>
          <div className="cdl-focus__grid">
            {focusAreas.map((area) => (
              <article className="cdl-focus-card" key={area.number}>
                <div className="cdl-focus-card__top">
                  <span>{area.number}</span>
                  <div className="cdl-focus-card__icon">{area.icon}</div>
                </div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <span className="cdl-focus-card__rule" />
              </article>
            ))}
          </div>
        </section>

        <section className="cdl-roadmap cdl-section" id="roadmap" aria-labelledby="roadmap-title">
          <div className="cdl-roadmap__heading">
            <p className="cdl-eyebrow">04 / The road ahead</p>
            <h2 id="roadmap-title">A movement grows<br />one voice at a time.</h2>
            <p>
              Our roadmap is a shared direction: open the door to debate, make space to practice,
              connect young people, and grow future leaders.
            </p>
          </div>
          <ol className="cdl-roadmap__steps">
            {roadmap.map((step) => (
              <li className="cdl-roadmap-step" key={step.number}>
                <span className="cdl-roadmap-step__number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

       
      </div>
        <section className="cdl-sponsors" aria-labelledby="cdl-sponsors-title">
        <div className="cdl-sponsors__heading">
          <h2 id="cdl-sponsors-title">
            Recognition &amp; <span>Trust</span>
          </h2>
          <p>
            The universities, ministries, and innovation programs that support our students.
          </p>
        </div>
        <div className="cdl-sponsors__rows">
          {sponsorRows.map((row, rowIndex) => (
            <div
              className={`cdl-sponsors__lane cdl-sponsors__lane--${row.direction}`}
              key={rowIndex}
              tabIndex={0}
              aria-label={`Sponsor logos row ${rowIndex + 1}`}
            >
              <div className="cdl-sponsors__track">
                {[0, 1].map((copyIndex) => (
                  <div
                    className="cdl-sponsors__set"
                    key={copyIndex}
                    aria-hidden={copyIndex === 1}
                  >
                    {row.logos.map((sponsor) => (
                      <div className="cdl-sponsors__logo" key={sponsor.number}>
                        <img
                          src={sponsor.image}
                          alt={copyIndex === 0 ? `Sponsor ${sponsor.number} logo` : ""}
                          draggable="false"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cdl-faq" aria-labelledby="cdl-faq-title">
        <div className="cdl-faq__inner">
          <div className="cdl-faq__heading">
            <h2 id="cdl-faq-title">
              Frequently Asked <span>Questions</span>
            </h2>
            <p>A few quick answers about CDL, debate, and getting involved.</p>
          </div>
          <div className="cdl-faq__list">
            {faqItems.map((item) => (
              <details className="cdl-faq__item" key={item.question}>
                <summary>
                  <span>{item.question}</span>
                  <span className="cdl-faq__icon">
                    <ChevronDown aria-hidden="true" />
                  </span>
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
