import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpenText,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Lightbulb,
  MessageCircle,
  MessageSquareText,
  Rocket,
  Search,
  Swords,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api/axiosInstance";
import defaultAvatar from "../../assets/img/nahideaIcon.png";
import stories from "../../modules/blog/stories";
import { founders } from "../../modules/founder/founderData";
import { startups } from "../../modules/startup/startupData";
import "./discover.css";

const categoryFilters = ["All", "Debates", "Mentors", "Teams", "Events", "Stories"];
const shortcuts = [
  { label: "Debates", target: "debates", icon: <Swords aria-hidden="true" /> },
  { label: "Find a Team", target: "teams", icon: <UsersRound aria-hidden="true" /> },
  { label: "Mentors", target: "mentors", icon: <GraduationCap aria-hidden="true" /> },
  { label: "Forum", target: "forum", icon: <MessageSquareText aria-hidden="true" /> },
  { label: "Events", target: "events", icon: <CalendarDays aria-hidden="true" /> },
  { label: "Winners", target: "winners", icon: <Trophy aria-hidden="true" /> },
  { label: "Stories", target: "stories", icon: <BookOpenText aria-hidden="true" /> },
  { label: "Startups", target: "startups", icon: <Rocket aria-hidden="true" /> },
];

export default function DiscoverHub() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [forumResult, setForumResult] = useState({ status: "loading", items: [] });
  const [rankingResult, setRankingResult] = useState({ status: "loading", items: [] });
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    let active = true;

    const loadForumPosts = async () => {
      try {
        const response = await api.get("/api/all-posts?page=1");
        const items = response.data?.data;
        if (!Array.isArray(items)) throw new Error("Forum response did not contain a post list.");
        if (active) setForumResult({ status: "ready", items });
      } catch (error) {
        console.error("Unable to load Discover forum previews.", error);
        if (active) setForumResult({ status: "error", items: [] });
      }
    };

    const loadRankings = async () => {
      try {
        const response = await api.get("/api/hof", { params: { page: 1, limit: 3 } });
        const items = response.data?.items;
        if (!Array.isArray(items)) throw new Error("Hall of Fame response did not contain an item list.");
        if (active) setRankingResult({ status: "ready", items });
      } catch (error) {
        console.error("Unable to load Discover winner previews.", error);
        if (active) setRankingResult({ status: "error", items: [] });
      }
    };

    loadForumPosts();
    loadRankings();
    return () => {
      active = false;
    };
  }, []);

  const matches = (category, ...values) => {
    if (activeFilter !== "All" && activeFilter !== category) return false;
    if (!normalizedQuery) return true;
    return values
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery);
  };

  const eventVisible = matches(
    "Events",
    "Events",
    "No upcoming events announced",
    "Upcoming workshops and tournaments will appear here as soon as they're announced",
  );
  const debateGuideVisible = matches(
    "Debates",
    "Debate guide",
    "Make your case. Hear theirs.",
    "Explore how thoughtful debate builds stronger reasoning",
  );
  const visibleFounders = founders.filter((founder) =>
    matches("Mentors", "Mentors", "Founders", founder.name, founder.role, founder.focus, founder.bio),
  );
  const visibleStartups = startups.filter((startup) =>
    matches("Startups", "Startups", startup.name, startup.industry, startup.description),
  );
  const visibleStories = stories
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .filter((story) =>
      matches("Stories", "Stories", "Blog", story.title, story.author, story.description, ...story.tags),
    )
    .slice(0, 6);
  const usablePosts = forumResult.items.filter((post) => post?.id && post?.data?.title);
  const debatePosts = usablePosts.filter((post) => post.post_type === "question");
  const forumPosts = usablePosts.filter((post) => post.post_type !== "question");
  const visibleDebates = debatePosts.filter((post) =>
    matches("Debates", "Debates", post.data.title, post.username),
  ).slice(0, 5);
  const visibleForumPosts = forumPosts.filter((post) =>
    matches("Forum", "Forum", post.data.title, post.username),
  ).slice(0, 5);
  const rankings = rankingResult.items
    .slice()
    .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  const visibleRankings = rankings.filter((user) =>
    matches("Winners", "Winners", user.username, `rank ${user.rank}`, `${user.score} points`),
  ).slice(0, 4);
  const teamActionVisible = matches(
    "Teams",
    "Teams",
    "No open rosters yet",
    "Explore teams and help shape the next roster",
  );
  const debateFallbackVisible = matches(
    "Debates",
    "Debates",
    "Start a debate",
    "Share a question or motion with the community",
  );
  const forumFallbackVisible = matches(
    "Forum",
    "Forum",
    "Start a conversation",
    "Post the first community discussion",
  );
  const forumLoadingVisible = forumResult.status === "loading"
    && (matches("Forum", "Forum", "Community conversations")
      || matches("Debates", "Debates", "Community conversations"));
  const winnerFallbackVisible = matches(
    "Winners",
    "Winners",
    "No spotlight yet",
    "Explore the Hall of Fame",
  );
  const hasVisibleContent = eventVisible
    || debateGuideVisible
    || visibleFounders.length > 0
    || visibleStartups.length > 0
    || visibleStories.length > 0
    || visibleDebates.length > 0
    || visibleForumPosts.length > 0
    || visibleRankings.length > 0
    || teamActionVisible
    || debateFallbackVisible
    || forumFallbackVisible
    || winnerFallbackVisible;

  return (
    <main className="discover-hub">
      <div className="discover-hub__inner">
        <header className="discover-hero">
          <p className="discover-eyebrow"><span aria-hidden="true" /> CamFoundr / Discover</p>
          <h1>Discover fresh <span>perspectives.</span></h1>
          <p className="discover-hero__intro">
            Find people, ideas, and opportunities worth your next click.
          </p>

          <label className="discover-search">
            <Search size={20} aria-hidden="true" />
            <span className="discover-visually-hidden">
              Search debates, mentors, teams, events, or stories
            </span>
            <input
              type="search"
              placeholder="Search debates, mentors, teams, events, or stories..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </label>

          <div className="discover-filters" role="group" aria-label="Filter discovery content">
            {categoryFilters.map((category) => (
              <button
                className={activeFilter === category ? "is-active" : ""}
                type="button"
                key={category}
                aria-pressed={activeFilter === category}
                onClick={() => setActiveFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </header>

        <nav className="discover-shortcuts" aria-label="Jump to a discovery category">
          {shortcuts.map((shortcut) => (
            <a key={shortcut.target} href={`#${shortcut.target}`}>
              <span>{shortcut.icon}</span>
              <span>{shortcut.label}</span>
            </a>
          ))}
        </nav>

        {eventVisible || debateGuideVisible || visibleRankings.length > 0 || winnerFallbackVisible ? (
          <SectionRow
            id="featured"
            eyebrow="A good place to start"
            title="Featured & happening"
            description="A quick look at what you can explore right now."
            to="/event"
            viewLabel="Explore events"
            featured
          >
            {eventVisible && (
              <ActionCard
                id="events"
                featured
                icon={<CalendarDays aria-hidden="true" />}
                category="Events"
                title="No upcoming events announced"
                description="Workshops and tournaments will appear here as soon as dates are confirmed."
                action="See event updates"
                to="/event#upcoming"
              />
            )}
            {debateGuideVisible && (
              <ActionCard
                id="debates"
                featured
                icon={<Lightbulb aria-hidden="true" />}
                category="Debate guide"
                title="Make your case. Hear theirs."
                description="Explore how thoughtful debate builds clearer reasoning and better listening."
                action="Explore debate"
                to="/arena"
              />
            )}
            {visibleRankings[0] ? (
              <WinnerCard user={visibleRankings[0]} featured />
            ) : winnerFallbackVisible ? (
              <ActionCard
                featured
                icon={<Trophy aria-hidden="true" />}
                category="Community spotlight"
                title="Discover community standouts"
                description={rankingResult.status === "error"
                  ? "Rankings could not load just now. Visit the Hall of Fame to explore."
                  : "See the members earning recognition across the community."}
                action="Visit Hall of Fame"
                to="/halloffame"
              />
            ) : null}
          </SectionRow>
        ) : null}

        {teamActionVisible || visibleFounders.length > 0 ? (
          <SectionRow
            id="teams"
            eyebrow="People make the difference"
            title="Find a team & mentors"
            description="Meet potential collaborators and learn from community founders."
            to="/teams"
            viewLabel="Explore the community"
          >
            {teamActionVisible && (
              <ActionCard
                icon={<UsersRound aria-hidden="true" />}
                category="Teams"
                title="No open rosters yet"
                description="Visit the team space to see what’s next or start a conversation about forming a team."
                action="Explore teams"
                to="/teams"
              />
            )}
            {visibleFounders.map((founder, index) => (
              <Link
                className="discover-card discover-mentor-card"
                key={founder.id}
                id={index === 0 ? "mentors" : undefined}
                to={`/founders/${founder.slug}`}
              >
                <img src={founder.portrait} alt="" loading="lazy" />
                <span className="discover-card__tag">Founder to learn from</span>
                <h3>{founder.name}</h3>
                <p>{founder.focus}</p>
                <span className="discover-card__action">View profile <ArrowRight size={15} /></span>
              </Link>
            ))}
          </SectionRow>
        ) : null}

        {visibleDebates.length > 0 || visibleForumPosts.length > 0 || debateFallbackVisible || forumFallbackVisible || forumLoadingVisible ? (
          <SectionRow
            id="forum"
            eyebrow="Join the conversation"
            title="Active forum & debate topics"
            description="Recent community questions and conversations."
            to="/forum"
            viewLabel="Visit the forum"
          >
            {visibleDebates.map((post) => (
              <ForumCard post={post} category="Debate" key={`debate-${post.id}`} />
            ))}
            {visibleForumPosts.map((post) => (
              <ForumCard post={post} category="Forum" key={`forum-${post.id}`} />
            ))}
            {forumLoadingVisible && (
              <StatusCard title="Loading community conversations…" />
            )}
            {forumResult.status === "error" && visibleDebates.length === 0 && visibleForumPosts.length === 0 && matches("Forum", "Forum", "Conversations are unavailable", "Open the forum") && (
              <ActionCard
                icon={<MessageCircle aria-hidden="true" />}
                category="Forum"
                title="Conversations are unavailable"
                description="We couldn’t load recent posts right now. You can still visit the community forum."
                action="Open the forum"
                to="/forum"
              />
            )}
            {forumResult.status !== "loading" && debatePosts.length < 3 && debateFallbackVisible && (
              <ActionCard
                id="debate-topics"
                icon={<Lightbulb aria-hidden="true" />}
                category="Debates"
                title="Start a debate"
                description="Share a question or motion and invite the community to think it through with you."
                action="Start a question"
                to="/create/question"
              />
            )}
            {forumResult.status !== "loading" && forumPosts.length < 3 && forumFallbackVisible && (
              <ActionCard
                icon={<MessageCircle aria-hidden="true" />}
                category="Forum"
                title="Start a conversation"
                description="Post the first community discussion and bring a new idea to the forum."
                action="Create a post"
                to="/create/content"
              />
            )}
          </SectionRow>
        ) : null}

        {visibleRankings.length > 0 || winnerFallbackVisible || visibleStartups.length > 0 ? (
          <SectionRow
            id="winners"
            eyebrow="Community spotlights"
            title="Winners & startups"
            description="Celebrate contributors and explore ventures built by the community."
            to="/halloffame"
            viewLabel="View Hall of Fame"
          >
            {visibleRankings.map((user) => (
              <WinnerCard user={user} key={user.userId} />
            ))}
            {rankingResult.status === "loading" && visibleRankings.length === 0 && (
              <StatusCard title="Loading community spotlights…" />
            )}
            {rankingResult.status === "error" && visibleRankings.length === 0 && winnerFallbackVisible && (
              <ActionCard
                icon={<Trophy aria-hidden="true" />}
                category="Winners"
                title="Spotlights are unavailable"
                description="We couldn’t load the latest rankings. Visit the Hall of Fame to try again."
                action="Open Hall of Fame"
                to="/halloffame"
              />
            )}
            {rankingResult.status === "ready" && rankings.length < 3 && winnerFallbackVisible && (
              <ActionCard
                icon={<Trophy aria-hidden="true" />}
                category="Winners"
                title="No spotlight just yet"
                description="The Hall of Fame will feature community standouts as they’re recognized."
                action="Explore the Hall of Fame"
                to="/halloffame"
              />
            )}
            {visibleStartups.map((startup, index) => (
              <Link
                className="discover-card discover-startup-card"
                key={startup.id}
                id={index === 0 ? "startups" : undefined}
                to={`/startups/${startup.slug}`}
              >
                <img src={startup.logo} alt="" loading="lazy" />
                <span className="discover-card__tag">{startup.industry}</span>
                <h3>{startup.name}</h3>
                <p>{startup.description}</p>
                <span className="discover-card__action">Explore startup <ArrowRight size={15} /></span>
              </Link>
            ))}
          </SectionRow>
        ) : null}

        {visibleStories.length > 0 && (
          <SectionRow
            id="stories"
            eyebrow="Ideas from the community"
            title="Latest stories"
            description="Fresh perspectives, founder lessons, and useful ideas to take with you."
            to="/blog"
            viewLabel="Read all stories"
          >
            {visibleStories.map((story) => (
              <Link
                className="discover-card discover-story-card"
                key={story.id}
                to={`/blog/${story.slug}`}
              >
                <img src={story.image} alt="" loading="lazy" />
                <span className="discover-card__tag">{story.readTime}</span>
                <h3>{story.title}</h3>
                <p>By {story.author}</p>
              </Link>
            ))}
          </SectionRow>
        )}

        {!hasVisibleContent && (
          <div className="discover-no-results" role="status">
            <Search size={21} aria-hidden="true" />
            <p>No matches found. Try another search or choose a different filter.</p>
          </div>
        )}
      </div>
    </main>
  );
}

function SectionRow({ id, anchorIds = [], eyebrow, title, description, to, viewLabel, featured = false, children }) {
  const trackRef = useRef(null);
  const scrollTrack = (direction) => {
    trackRef.current?.scrollBy({
      left: trackRef.current.clientWidth * 0.8 * direction,
      behavior: "smooth",
    });
  };

  return (
    <section className={`discover-section${featured ? " discover-section--featured" : ""}`} id={id} aria-labelledby={`${id}-title`}>
      {anchorIds.map((anchorId) => (
        <span className="discover-section__anchor" id={anchorId} key={anchorId} aria-hidden="true" />
      ))}
      <header className="discover-section__heading">
        <div>
          <p className="discover-eyebrow">{eyebrow}</p>
          <h2 id={`${id}-title`}>{title}</h2>
          <p className="discover-section__description">{description}</p>
        </div>
        <Link className="discover-view-all" to={to}>
          {viewLabel} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>
      <div className="discover-carousel">
        <button
          className="discover-carousel__arrow discover-carousel__arrow--left"
          type="button"
          aria-label={`Scroll ${title} left`}
          onClick={() => scrollTrack(-1)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div className="discover-carousel__track" ref={trackRef}>
          {children}
        </div>
        <button
          className="discover-carousel__arrow discover-carousel__arrow--right"
          type="button"
          aria-label={`Scroll ${title} right`}
          onClick={() => scrollTrack(1)}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function ActionCard({ id, featured = false, icon, category, title, description, action, to }) {
  return (
    <Link
      className={`discover-card discover-action-card${featured ? " discover-card--featured" : ""}`}
      id={id}
      to={to}
    >
      <span className="discover-action-card__icon">{icon}</span>
      <span className="discover-card__tag">{category}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="discover-card__action">{action} <ArrowRight size={15} aria-hidden="true" /></span>
    </Link>
  );
}

function WinnerCard({ user, featured = false }) {
  return (
    <Link
      className={`discover-card discover-winner-card${featured ? " discover-card--featured" : ""}`}
      to="/halloffame"
    >
      <img src={user.avatar_url || defaultAvatar} alt="" loading="lazy" />
      <span className="discover-card__tag">Hall of Fame · Rank {user.rank}</span>
      <h3>{user.username}</h3>
      <p>{Number(user.score ?? 0).toLocaleString()} community points</p>
    </Link>
  );
}

function ForumCard({ post, category }) {
  const replies = Number(post.comments_count ?? 0);

  return (
    <Link className="discover-card discover-forum-card" to={`/aboutpost/${post.id}`}>
      <span className="discover-card__tag">{category}</span>
      <h3>{post.data.title}</h3>
      <p>{replies} {replies === 1 ? "reply" : "replies"} · {formatActivity(post.created_at)}</p>
    </Link>
  );
}

function StatusCard({ title }) {
  return (
    <div className="discover-card discover-status-card" role="status">
      <span className="discover-status-card__dot" aria-hidden="true" />
      <p>{title}</p>
    </div>
  );
}

function formatActivity(value) {
  if (!value) return "Recently active";
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "Recently active";

  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
