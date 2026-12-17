import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, ChevronDown, MapPin, Sparkles, Users } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { founders } from "./founderData";
import "./founder.css";

const focusOptions = ["All focus areas", "Future of work", "Product & growth", "Climate & cities", "Creative tools"];
const stages = ["All stages", "Idea to launch", "Early stage", "Scaling"];

export default function Founder() {
  const [focus, setFocus] = useState("All focus areas");
  const [stage, setStage] = useState("All stages");
  const navigate = useNavigate();
  const filteredFounders = useMemo(() => founders.filter((founder) => (focus === "All focus areas" || founder.focus === focus) && (stage === "All stages" || founder.stage === stage)), [focus, stage]);

  return <div className="founder-page">
    <header className="founder-intro"><div><p className="founder-kicker"><Sparkles size={15} aria-hidden="true" /> The people behind the work</p><h1>Meet the minds<br /><em>moving forward.</em></h1></div><p className="founder-intro-copy">Honest stories from founders choosing to build with curiosity, courage, and a point of view.</p></header>
    <section className="founder-toolbar" aria-label="Filter founders"><span className="founder-filter-label">Find by focus</span><div className="founder-focus-filters">{focusOptions.map((option) => <button className={focus === option ? "is-active" : ""} key={option} type="button" onClick={() => setFocus(option)} aria-pressed={focus === option}>{option}</button>)}</div><label className="stage-filter"><Users size={15} aria-hidden="true" /><span className="sr-only">Filter by founder stage</span><select value={stage} onChange={(event) => setStage(event.target.value)}><option>All stages</option>{stages.slice(1).map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></label></section>
    <div className="founder-results-heading"><div><p className="section-eyebrow">The directory</p><h2>People worth learning from</h2></div><span>{filteredFounders.length} founders</span></div>
    <div className="founder-grid">{filteredFounders.map((founder) => <article className="founder-card" key={founder.id}><div className="founder-card-image"><img src={founder.portrait} alt={founder.name} /><span>{founder.stage}</span></div><div className="founder-card-body"><p className="founder-role">{founder.role}</p><h3>{founder.name}</h3><p className="founder-card-bio">{founder.bio}</p><div className="founder-card-footer"><span><MapPin size={14} /> {founder.location}</span><button type="button" onClick={() => navigate(`/founders/${founder.slug}`)}>View profile <ArrowUpRight size={15} /></button></div></div></article>)}</div>
    {filteredFounders.length === 0 && <p className="founder-empty">No founders match those filters yet.</p>}
  </div>;
}

export function FounderDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const founder = founders.find((item) => item.slug === slug);
  if (!founder) return <div className="founder-page"><button className="founder-back-link" type="button" onClick={() => navigate("/founders")}><ArrowLeft size={17} /> Back to founders</button><h1 className="founder-missing">Founder not found.</h1></div>;

  return <div className="founder-page founder-detail-page"><button className="founder-back-link" type="button" onClick={() => navigate("/founders")}><ArrowLeft size={17} aria-hidden="true" /> Back to founders</button><header className="founder-profile-hero"><img src={founder.portrait} alt={founder.name} /><div><p className="founder-kicker">Founder profile</p><h1>{founder.name}</h1><p className="founder-profile-role">{founder.role}</p><div className="founder-profile-meta"><span><MapPin size={15} /> {founder.location}</span><span><Users size={15} /> {founder.stage}</span><span>{founder.focus}</span></div></div></header><div className="founder-detail-layout"><main><section className="founder-story"><p className="section-eyebrow">The story</p><h2>{founder.bio}</h2><p>Founders rarely build in a straight line. This is a living profile of the questions, choices, and small wins shaping {founder.name}'s work right now.</p></section><section className="founder-principle"><p className="section-eyebrow">A principle they build by</p><blockquote>“{founder.principle}”</blockquote></section><section className="founder-updates"><div className="founder-updates-heading"><div><p className="section-eyebrow">Build in public</p><h2>Daily / weekly updates</h2></div><span><CalendarDays size={15} /> Latest notes</span></div><div className="founder-update-list">{founder.updates.map((update) => <article className="founder-update" key={update.title}><div className="founder-update-date">{update.date}</div><div><h3>{update.title}</h3><p>{update.body}</p></div><Check className="founder-update-check" size={18} /></article>)}</div></section></main><aside className="founder-side-panel"><p className="section-eyebrow">Currently exploring</p><h3>{founder.focus}</h3><div className="side-rule" /><p>{founder.name} shares the work as it happens: the decisions, experiments, and lessons that do not fit in a launch announcement.</p><button type="button" onClick={() => navigate("/founders")}>Meet more founders <ArrowUpRight size={15} /></button></aside></div></div>;
}