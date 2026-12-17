import { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CircleHelp,
  Crown,
  Gem,
  HeartHandshake,
  MapPin,
  Megaphone,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./sponsor.css";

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

const sponsorAssignments = [
  { name: "Gold Sponsors", className: "gold", numbers: [1, 2, 3] },
  { name: "Silver Sponsors", className: "silver", numbers: [4, 5, 6] },
  { name: "Emerald Sponsors", className: "emerald", numbers: [7, 8, 9] },
  { name: "Venue Sponsors", className: "venue", numbers: [10, 11] },
  { name: "Media Sponsors", className: "media", numbers: [12, 13] },
  { name: "In-kind Sponsors", className: "in-kind", numbers: [14, 15] },
  { name: "Funding & Support", className: "funding-support", numbers: [16, 17, 18] },
];

const sponsorTiers = sponsorAssignments.map((tier) => ({
  ...tier,
  logos: sponsorLogos.filter((sponsor) => tier.numbers.includes(sponsor.number)),
}));

const partnershipOptions = [
  {
    name: "Gold",
    description: "Lead our mission and amplify young voices.",
    className: "gold",
    icon: Crown,
  },
  {
    name: "Emerald",
    description: "Build skills and grow future leaders.",
    className: "emerald",
    icon: Gem,
  },
  {
    name: "Silver",
    description: "Stand with a community growing through dialogue.",
    className: "silver",
    icon: Award,
  },
  {
    name: "Venue",
    description: "Host students, events, and new ideas.",
    className: "venue",
    icon: MapPin,
  },
  {
    name: "Media",
    description: "Share stories and amplify young voices.",
    className: "media",
    icon: Megaphone,
  },
  {
    name: "In-kind",
    description: "Contribute useful goods or services.",
    className: "in-kind",
    icon: PackageCheck,
  },
  {
    name: "Funding & Support",
    description: "Help make more opportunities possible.",
    className: "funding-support",
    icon: HeartHandshake,
  },
  {
    name: "Other / custom",
    description: "Have another idea? Let’s shape it together.",
    className: "custom",
    icon: CircleHelp,
    isCustom: true,
  },
];

export default function Sponsor() {
  const sponsorContentRef = useRef(null);

  useEffect(() => {
    const revealItems = sponsorContentRef.current?.querySelectorAll("[data-scroll-reveal]");
    if (!revealItems?.length || !("IntersectionObserver" in window)) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    revealItems.forEach((item, index) => {
      item.classList.add("sponsor-scroll-reveal--pending");
      item.style.setProperty("--reveal-delay", `${(index % 4) * 80}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("sponsor-scroll-reveal--visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sponsor-page">
      <div className="sponsor-page__inner" ref={sponsorContentRef}>
        
        <section className="sponsor-partners" id="our-partners" aria-labelledby="sponsor-partners-title">

          {sponsorLogos.length > 0 ? (
            sponsorTiers.map((tier) => (
              <section
                className="sponsor-tier"
                key={tier.name}
                aria-labelledby={`sponsor-tier-${tier.className}`}
                data-scroll-reveal
              >
                <h3 id={`sponsor-tier-${tier.className}`}>{tier.name}</h3>
                <div className={`sponsor-logo-grid sponsor-logo-grid--${tier.className}`}>
                  {tier.logos.map((sponsor) => (
                    <div className="sponsor-logo-card" key={sponsor.number}>
                      <img
                        src={sponsor.image}
                        alt={`Partner logo ${sponsor.number}`}
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="sponsor-partners__empty">
              <Sparkles aria-hidden="true" />
              <p>Our partner wall is growing. We’d love to add your organization next.</p>
            </div>
          )}
        </section>

        <section className="sponsor-options" aria-labelledby="sponsor-options-title">
          <h2 id="sponsor-options-title" style={{textAlign:'center', marginBottom:'80px'}}>Many ways to make an impact.</h2>
      
          <div className="sponsor-option-grid">
            {partnershipOptions.map((option) => {
              const OptionIcon = option.icon;
              return (
                <article
                  className={`sponsor-option-card sponsor-option-card--${option.className}`}
                  key={option.name}
                  data-scroll-reveal
                >
                  <span className="sponsor-option-card__icon" aria-hidden="true">
                    <OptionIcon />
                  </span>
                  <h3>{option.name}</h3>
                  <p>{option.description}</p>
                  {option.isCustom ? (
                    <Link to="/feedback" aria-label="Suggest a custom sponsorship">
                      Propose <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  ) : (
                    <a href="#become-a-sponsor" aria-label={`Ask about ${option.name} sponsorship`}>
                      Explore <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </section>

      </div>
    </div>
  );
}
