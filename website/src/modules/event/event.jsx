import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Globe2,
  MapPin,
  MessageCircle,
  Mic2,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./event.css";

const API_URL = import.meta.env.VITE_SERVER_URL;

const eventFormats = [
  {
    icon: <Mic2 aria-hidden="true" />,
    title: "Workshops",
    detail: "Practice public speaking, critical thinking, and debate fundamentals.",
  },
  {
    icon: <UsersRound aria-hidden="true" />,
    title: "Tournaments",
    detail: "Put your preparation to work and learn alongside other teams.",
  },
  {
    icon: <MessageCircle aria-hidden="true" />,
    title: "Community sessions",
    detail: "Meet other curious people and explore ideas together.",
  },
  {
    icon: <Globe2 aria-hidden="true" />,
    title: "Online talks",
    detail: "Join a conversation or learn from wherever you are.",
  },
];

const eventGuidelines = [
  {
    icon: <CalendarDays aria-hidden="true" />,
    title: "Check the event details",
    detail: "Review the date, format, location, and any preparation notes in the event listing.",
  },
  {
    icon: <Clock3 aria-hidden="true" />,
    title: "Arrive prepared",
    detail: "Plan your travel or tech setup ahead of time, and bring anything the host recommends.",
  },
  {
    icon: <MessageCircle aria-hidden="true" />,
    title: "Take part respectfully",
    detail: "Listen with curiosity, share the conversation, and make room for different perspectives.",
  },
  {
    icon: <UsersRound aria-hidden="true" />,
    title: "Follow the host's lead",
    detail: "Help keep the session welcoming by following event and venue guidance.",
  },
];

const eventFaqs = [
  {
    question: "Do I need debate experience to join?",
    answer: "No experience is needed for beginner-friendly sessions. Each event listing will explain its audience and any prerequisites.",
  },
  {
    question: "Can I attend on my own?",
    answer: "Event details will explain who can register and whether you need a partner or team. If you are new, look for sessions marked beginner-friendly.",
  },
  {
    question: "Are CDL events free?",
    answer: "Any cost will be shown clearly on the event listing before registration. There are no events scheduled right now.",
  },
  {
    question: "Where do events take place?",
    answer: "Each listing will include whether it is online or in person, plus the venue or joining instructions once confirmed.",
  },
];

const samplePastEvents = [
  {
    category: "Competition S3",
    date: "September 22, 2025",
    title: "Community Debate Meetup",
    description: "A sample gathering for young debaters to meet, exchange ideas, and sharpen their arguments together.",
    location: "Phnom Penh · Sample venue",
    time: "2:00 PM – 5:00 PM",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Audience gathered at a community event",
  },
  {
    category: "Competition S2",
    date: "August 16, 2025",
    title: "Speak With Confidence",
    description: "An example workshop recap focused on clear delivery, thoughtful rebuttals, and finding your voice.",
    location: "Phnom Penh · Sample venue",
    time: "9:00 AM – 12:00 PM",
    image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Speakers and attendees at a conference",
  },
  {
    category: "Competition S1",
    date: "July 05, 2025",
    title: "Ideas in Action: Youth Forum",
    description: "A demo recap showing how students can share perspectives and turn a lively discussion into new connections.",
    location: "Phnom Penh · Sample venue",
    time: "1:00 PM – 4:00 PM",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "People connecting at a community gathering",
  },
];

export default function EventPage() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const calendarUrl = `${window.location.origin}/cdl-events.ics`;
  const googleCalendarUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(calendarUrl)}`;

  const subscribeForUpdates = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      if (!API_URL) {
        throw new Error("Event updates are temporarily unavailable. Please try again later.");
      }

      const response = await fetch(`${API_URL}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "We couldn't sign you up for updates.");
      }

      setEmail("");
      setConsent(false);
      setStatus({
        type: "success",
        message: "You're on the list. We'll share CDL announcements and event updates with you.",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "We couldn't sign you up. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="events-page">
      <div className="events-page__inner">
        <section className="events-upcoming" id="upcoming" aria-labelledby="events-upcoming-title">
          <div className="events-section-heading">
              <h2 id="events-upcoming-title" style={{margin: 0}}>No upcoming events</h2>
          </div>

          <div className="events-empty">
            <div className="events-empty__icon"><CalendarDays aria-hidden="true" /></div>
            <div className="events-empty__copy">
              <span className="events-empty__label">Nothing scheduled just yet</span>
              <h3>Be the first to know when we set a date.</h3>
              <p>
                No upcoming events have been announced. Leave your email and we’ll send
                CDL news and event announcements your way.
              </p>
            </div>

            <form className="events-alert-form" onSubmit={subscribeForUpdates}>
              <label className="events-visually-hidden" htmlFor="events-alert-email">Email address</label>
              <div className="events-alert-form__field">
                <input
                  id="events-alert-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder="Your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                <button type="submit" disabled={isSubmitting || !consent}>
                  {isSubmitting ? "Joining..." : "Keep me posted"}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
              <label className="events-alert-form__consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  required
                />
                <span>I agree to receive CDL updates. See our <Link to="/privacypolicy">Privacy Policy</Link>.</span>
              </label>
              {status.message && (
                <p className={`events-alert-form__status events-alert-form__status--${status.type}`} role={status.type === "error" ? "alert" : "status"}>
                  {status.message}
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="events-recaps" aria-labelledby="events-recaps-title">
          <div className="events-section-heading">
            <div>
              <h2 id="events-recaps-title" style={{margin: 0}}>Past events</h2>
            </div>
          </div>
          <div className="events-recap-grid">
            {samplePastEvents.map((event) => (
              <article className="events-recap-card" key={event.title}>
                <div className="events-recap-card__image">
                  <img src={event.image} alt={event.imageAlt} loading="lazy" />
                  <span>{event.category}</span>
                </div>
                <div className="events-recap-card__content">
                  <p className="events-recap-card__date">
                    <CalendarDays size={17} aria-hidden="true" />
                    {event.date}
                  </p>
                  <h3>{event.title}</h3>
                  <p className="events-recap-card__description">{event.description}</p>
                  <div className="events-recap-card__meta">
                    <span><MapPin size={16} aria-hidden="true" />{event.location}</span>
                    <span><Clock3 size={16} aria-hidden="true" />{event.time}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="events-formats" aria-labelledby="events-formats-title">
          <div className="events-section-heading">
           
              <h2 id="events-formats-title" style={{margin: 0}}>Ways to take part</h2>
            
          </div>
          <div className="events-format-grid">
            {eventFormats.map((format, index) => (
              <article className="events-format-card" key={format.title}>
                <div className="events-format-card__top">
                  <span>{format.icon}</span>
                  <span>0{index + 1}</span>
                </div>
                <h3>{format.title}</h3>
                <p>{format.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="events-guidelines" aria-labelledby="events-guidelines-title">
          <div className="events-section-heading">
            <div>
              <h2 id="events-guidelines-title" style={{margin: 0}}>Event guidelines</h2>
            </div>
          </div>
          <ol className="events-guidelines__roadmap">
            {eventGuidelines.map((guideline, index) => (
              <li className="events-guidelines__step" key={guideline.title}>
                <div className="events-guidelines__marker" aria-hidden="true">
                  {guideline.icon}
                </div>
                <p className="events-guidelines__step-label">Step 0{index + 1}</p>
                <h3>{guideline.title}</h3>
                <p className="events-guidelines__detail">{guideline.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="events-faq" aria-labelledby="events-faq-title">
          <div className="events-faq__heading">
            <h2 id="events-faq-title" style={{margin: 0}}>Before you show up.</h2>
            <p>Event-specific details like venue, cost, schedule, and prep will be included with each announcement.</p>
          </div>
          <div className="events-faq__list">
            {eventFaqs.map((item, index) => (
              <details className="events-faq__item" key={item.question}>
                <summary>
                  <span>{item.question}</span>
                  <span className="events-faq__number">0{index + 1}</span>
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

         <section className="events-host" aria-labelledby="events-host-title">
          <div className="events-host__icon"><MessageCircle aria-hidden="true" /></div>
          <div>
            <h2 id="events-host-title">Have an idea for a session?</h2>
            <p>Suggest a topic, invite CDL to your school, or tell us how you’d like to host.</p>
          </div>
          <Link className="events-button events-button--light" to="/feedback">
            Propose an event <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>

  
      </div>
    </div>
  );
}
