import { useState } from "react";
import { faFacebookF, faInstagram, faLinkedinIn, faTiktok, faYoutube } from "@fortawesome/free-brands-svg-icons";
import { faLocationDot, faPaperPlane, faPhone, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import "./footer.css";
import cdlLogo from '../assets/img/cdlLogo.png';

const API_URL = import.meta.env.VITE_SERVER_URL;

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      if (!API_URL) {
        throw new Error("Email signup is temporarily unavailable. Please try again later.");
      }

      const response = await fetch(`${API_URL}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: true }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "We couldn't complete your subscription.");
      }

      setEmail("");
      setStatus({ type: "success", message: result.message });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error
          ? error.message
          : "We couldn't complete your subscription. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="cdl-footer">
      <div className="cdl-footer__inner">
        {/* <div className="cdl-footer__top">
          <span className="logo-font-main">CDL</span>
        </div> */}
         <div className="logo-div" style={{margin:0, padding:0,  marginBottom:'25px'}}>
                  <img src={cdlLogo} className="logo-main"/>
                </div>

        <div className="cdl-footer__main">
          <nav className="cdl-footer__column" aria-label="Explore">
            <h2>Explore</h2>
            <ul>
              <li><Link to="/home#roadmap">About Us</Link></li>
              <li><Link to="/home#roadmap">Our mission</Link></li>
              <li><Link to="/blog">Stories & Blogs</Link></li>
              <li><Link to="/home#about">Topic</Link></li>
              <li><Link to="/home#mission">Winners</Link></li>
              <li><Link to="/home#about">Sponsors</Link></li>
            </ul>
          </nav>

          <nav className="cdl-footer__column" aria-label="Community">
            <h2>Our community</h2>
            <ul>
              <li><Link to="/register">Event</Link></li>
              <li><Link to="/register">Mentors</Link></li>
              <li><Link to="/register">Team</Link></li>
              <li><Link to="/login">Online Debate</Link></li>
              <li><Link to="/forum">Online Forum</Link></li>
              <li><Link to="/feedback">Send feedback</Link></li>
            </ul>
          </nav>

            <section className="cdl-footer__column cdl-footer__join" aria-labelledby="footer-join-title">

            <h2 id="footer-join-title" className="cdl-footer__join-title">
              Follow CDL
            </h2>
            <div className="cdl-footer__socials">
              <a
                href="https://www.instagram.com/cambodiandebateleague/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Cambodian Debate League on Instagram"
              >
                <FontAwesomeIcon icon={faInstagram} aria-hidden="true" />
              </a>

              <a
                href="https://www.facebook.com/p/Cambodian-Debate-League-CDL-61552655401507/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Cambodian Debate League on Facebook"
              >
                <FontAwesomeIcon icon={faFacebookF} aria-hidden="true" />
              </a>
               <a
                href="https://www.facebook.com/p/Cambodian-Debate-League-CDL-61552655401507/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Cambodian Debate League on Facebook"
              >
                <FontAwesomeIcon icon={faLinkedinIn} aria-hidden="true" />
              </a>
              <a
                href="https://www.facebook.com/p/Cambodian-Debate-League-CDL-61552655401507/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Cambodian Debate League on Facebook"
              >
                <FontAwesomeIcon icon={faYoutube} aria-hidden="true" />
              </a>
              <a
                href="https://www.facebook.com/p/Cambodian-Debate-League-CDL-61552655401507/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Cambodian Debate League on Facebook"
              >
                <FontAwesomeIcon icon={faTiktok} aria-hidden="true" />
              </a>
              <a
                href="https://www.facebook.com/p/Cambodian-Debate-League-CDL-61552655401507/"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Cambodian Debate League on Facebook"
              >
                <FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" />
              </a>
            </div>

          
            <nav className="cdl-footer__column" aria-label="Community" style={{margin: 0,marginTop:25, borderBottom:'none'}}>
              <h2>Contact</h2>
              <ul>
                <li><Link to="/login"><FontAwesomeIcon icon={faLocationDot }/> Monivong Blvd (93), 12301 Phnom Penh, Phnom Penh, Cambodia</Link></li>
                <li><Link to="/forum"><FontAwesomeIcon icon={faPhone}/> +855 76 786 456</Link></li>
                <li><Link to="/feedback"><FontAwesomeIcon icon={faEnvelope}/> info@cambodiandebateleague.com</Link></li>
              </ul>
            </nav>

          </section>
          
          <section className="cdl-footer__column cdl-footer__updates" aria-labelledby="footer-updates-title" style={{borderBottom:'none'}}>
            <h2 id="footer-updates-title">Newsletters</h2>
          
            <p>Get stories, events, and opportunities for young people in Cambodia.</p>
            <form className="cdl-footer__subscribe" onSubmit={handleNewsletterSubmit}>
              <div className="cdl-footer__subscribe-field">
                <input
                  id="cdl-newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder="What's your email?"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                <button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Subscribing..." : "Subscribe"}
                </button>
              </div>
              <label className="cdl-footer__consent">
                <input type="checkbox" name="consent" required />
                <span>
                  I agree to receive CDL updates. See our <Link to="/privacypolicy">Privacy Policy</Link>.
                </span>
              </label>
              {status.message && (
                <p
                  className={`cdl-footer__subscribe-status cdl-footer__subscribe-status--${status.type}`}
                  role={status.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                >
                  {status.message}
                </p>
              )}
            </form>
          </section>

        

        </div>

        <div className="cdl-footer__bottom">
          <nav aria-label="Legal">
            <Link to="/cdlrule">Community guidelines</Link>
            <Link to="/privacypolicy">Privacy</Link>
            <Link to="/agreement">Terms of use</Link>
            <Link to="/accessibility">Accessibility</Link>
          </nav>
          <p>© {new Date().getFullYear()} Cambodian Debate League. All rights reserved.</p>
        </div>
      </div>
{/* 
      <div className="cdl-footer__wordmark" aria-hidden="true">
        CambodianDebateLeague
      </div> */}
    </footer>
  );
}
