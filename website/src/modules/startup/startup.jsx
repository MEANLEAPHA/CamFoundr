import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, MapPin, Sparkles, Users } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { startups } from "./startupData";
import "./startup.css";

const industries = ["All industries", "SaaS", "Healthtech", "Climate", "Creative tools"];
const employeeRanges = ["All team sizes", "2-5", "6-10", "11-25", "26-50"];

export default function Startup() {
  const [industry, setIndustry] = useState("All industries");
  const [employees, setEmployees] = useState("All team sizes");
  const navigate = useNavigate();
  const filteredStartups = useMemo(() => startups.filter((startup) => (industry === "All industries" || startup.industry === industry) && (employees === "All team sizes" || startup.employees === employees)), [industry, employees]);

  return <div className="startup-page">
    <header className="startup-intro"><div><p className="startup-kicker"><Sparkles size={15} aria-hidden="true" /> The CamFoundr directory</p><h1>Companies with<br /><em>something to prove.</em></h1></div><p className="startup-intro-copy">Meet the founders building thoughtful companies, one useful update at a time.</p></header>
    <section className="startup-toolbar" aria-label="Filter startups"><div className="startup-filter-label">Browse the directory</div><div className="startup-industry-filters">{industries.map((item) => <button className={industry === item ? "is-active" : ""} key={item} type="button" onClick={() => setIndustry(item)} aria-pressed={industry === item}>{item}</button>)}</div><label className="employee-filter"><Users size={15} aria-hidden="true" /><span className="sr-only">Filter by employee range</span><select value={employees} onChange={(event) => setEmployees(event.target.value)}><option value="All team sizes">All team sizes</option>{employeeRanges.slice(1).map((range) => <option key={range} value={range}>{range} people</option>)}</select><ChevronDown size={15} aria-hidden="true" /></label></section>
    <div className="startup-results-heading"><div><p className="section-eyebrow">The builders</p><h2>Find your next favorite company</h2></div><span>{filteredStartups.length} companies</span></div>
    <div className="startup-grid">{filteredStartups.map((startup) => <article className="startup-card" key={startup.id}><div className={`startup-card-top accent-${startup.accent}`}><img className="startup-logo" src={startup.logo} alt={`${startup.name} logo`} /><span>{startup.industry}</span></div><div className="startup-card-body"><div className="startup-card-title"><h3>{startup.name}</h3><span>{startup.employees} people</span></div><p>{startup.description}</p><div className="startup-card-meta"><span><MapPin size={14} aria-hidden="true" /> {startup.location}</span><button type="button" onClick={() => navigate(`/startups/${startup.slug}`)}>View company <ArrowUpRight size={15} aria-hidden="true" /></button></div></div></article>)}</div>
    {filteredStartups.length === 0 && <p className="startup-empty">No companies match those filters yet.</p>}
  </div>;
}

export function StartupDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const startup = startups.find((item) => item.slug === slug);
  if (!startup) return <div className="startup-page"><button className="startup-back-link" type="button" onClick={() => navigate("/startups")}><ArrowLeft size={17} /> Back to directory</button><h1 className="startup-missing">Company not found.</h1></div>;

  return <div className="startup-page startup-detail-page"><button className="startup-back-link" type="button" onClick={() => navigate("/startups")}><ArrowLeft size={17} aria-hidden="true" /> Back to directory</button><header className={`startup-profile-hero accent-${startup.accent}`}><img className="startup-profile-logo" src={startup.logo} alt={`${startup.name} logo`} /><div><p className="startup-kicker">Startup portfolio</p><h1>{startup.name}</h1><p>{startup.description}</p><div className="startup-profile-meta"><span><BriefcaseBusiness size={15} /> {startup.industry}</span><span><Users size={15} /> {startup.employees} people</span><span><MapPin size={15} /> {startup.location}</span></div></div></header><div className="startup-detail-layout"><main><section className="mission-section"><p className="section-eyebrow">The mission</p><h2>{startup.mission}</h2><p>We are building a company with a long view: close to the people we serve, honest about the work, and deliberate about the difference it can make.</p></section><section className="updates-section"><div className="updates-heading"><div><p className="section-eyebrow">Inside the build</p><h2>Daily / weekly updates</h2></div><span><CalendarDays size={15} /> Building in public</span></div><div className="updates-list">{startup.updates.map((update) => <article className="update-entry" key={update.title}><div className="update-date">{update.date}</div><div><h3>{update.title}</h3><p>{update.body}</p></div><Check className="update-check" size={18} aria-hidden="true" /></article>)}</div></section></main><aside className="startup-side-panel"><p className="section-eyebrow">Current focus</p><h3>{startup.focus}</h3><a href={`https://${startup.website}`} target="_blank" rel="noreferrer">Visit company <ArrowUpRight size={16} /></a><div className="side-rule" /><p className="side-note">This portfolio is a living snapshot. Follow the updates to see how the team thinks, ships, and learns.</p></aside></div></div>;
}