import { ArrowUpRight, CalendarDays, Lightbulb, MessageCircle, Newspaper, Rocket, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import "./navPages.css";
import DiscoverHub from "./DiscoverHub";

const destinations = [
  {
    icon: <Newspaper aria-hidden="true" />,
    label: "Stories",
    title: "Read the latest",
    description: "Ideas, experiences, and perspectives from the CDL community.",
    to: "/blog",
  },
  {
    icon: <MessageCircle aria-hidden="true" />,
    label: "Community",
    title: "Join the conversation",
    description: "Share your thoughts and hear what others are thinking.",
    to: "/forum",
  },
  {
    icon: <CalendarDays aria-hidden="true" />,
    label: "Events",
    title: "Meet up and take part",
    description: "Find out what to expect at CDL gatherings and activities.",
    to: "/event",
  },
  {
    icon: <Lightbulb aria-hidden="true" />,
    label: "Debate",
    title: "Explore debate",
    description: "Learn how debate helps us reason, speak, and listen.",
    to: "/arena",
  },
  {
    icon: <Users aria-hidden="true" />,
    label: "Teams",
    title: "Find a team",
    description: "Discover teams and opportunities to collaborate.",
    to: "/teams",
  },
  {
    icon: <Rocket aria-hidden="true" />,
    label: "Startups",
    title: "Discover startups",
    description: "Browse ideas and ventures built by the community.",
    to: "/startups",
  },
];

export default function Explore() {
  const isDiscoverPage = useLocation().pathname === "/discover";

  if (isDiscoverPage) return <DiscoverHub />;

  return (
    <div className="cdl-directory-page">
      <div className="cdl-directory-page__inner">
        <div className="cdl-directory-hero">
          <p className="cdl-directory-eyebrow"><span /> CDL / {isDiscoverPage ? "Discover" : "Browse"}</p>
          <h1>
            {isDiscoverPage ? (
              <>Discover fresh<br /><span>perspectives.</span></>
            ) : (
              <>Find your next<br /><span>conversation.</span></>
            )}
          </h1>
          <p className="cdl-directory-hero__intro">
            {isDiscoverPage
              ? "Find stories, conversations, and opportunities that bring new ideas into view."
              : "Explore stories, community discussions, events, and ways to get involved with thoughtful debate in Cambodia."}
          </p>
        </div>

        <section className="cdl-directory-grid" aria-label={isDiscoverPage ? "Discover CDL" : "Browse CDL"}>
          {destinations.map((destination, index) => (
            <Link
              className="cdl-directory-card"
              key={destination.to}
              to={destination.to}
              aria-label={`${destination.label}: ${destination.title}`}
            >
              <span className="cdl-directory-card__number">{String(index + 1).padStart(2, "0")}</span>
              <span className="cdl-directory-card__icon">{destination.icon}</span>
              <span className="cdl-directory-card__label">{destination.label}</span>
              <span className="cdl-directory-card__title">{destination.title}</span>
              <span className="cdl-directory-card__description">{destination.description}</span>
              <ArrowUpRight className="cdl-directory-card__arrow" aria-hidden="true" />
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
