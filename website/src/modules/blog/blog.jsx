import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  Check,
  Clock3,
  Play,
  Search,
  X,
  Plus,
  Funnel,
  Shapes,
  ListVideo
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import stories from "./stories";
import "./blog.css";

const topicOptions = [...new Set(stories.flatMap((story) => story.tags))].sort();
const STORIES_PER_PAGE = 6;
const sortOptions = [
  { value: "latest", label: "By date" },
  { value: "az", label: "A–Z" },
  { value: "duration", label: "Duration" },
  { value: "saved", label: "Most saved" },
  { value: "read", label: "Most read" },
  { value: "liked", label: "Most liked" },
];

export default function Blog() {
  return (
    <div className="blog-page">
      <div className='blog-header'>
        <div className='blog-welcome'>
            <h1 id="blog-h1">CDL Blogs</h1>
            <p id="blog-p">Every branch holds many knowledge from great minds like you, plant your ideas and grow with us today</p>
        </div>
        <button id='blog-create-btn'><Plus /> Create Blogs</button>
      </div>
      <BlogStories />
    </div>
  );
}

function BlogStories() {
  const filterRowRef = useRef(null);
  const [query, setQuery] = useState("");
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [contentType, setContentType] = useState("all");
  const [sortBy, setSortBy] = useState("latest");
  const [displayCount, setDisplayCount] = useState(STORIES_PER_PAGE);
  const [savedStories, setSavedStories] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("savedBlogStories") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error("Unable to load saved stories.", error);
      return [];
    }
  });

  useEffect(() => {
    const closeOtherDropdowns = (event) => {
      if (!(event.target instanceof Element)) return;

      const clickedDropdown = event.target.closest(".blog-dropdown");
      filterRowRef.current
        ?.querySelectorAll(".blog-dropdown[open]")
        .forEach((dropdown) => {
          if (dropdown !== clickedDropdown) dropdown.open = false;
        });
    };

    document.addEventListener("pointerdown", closeOtherDropdowns);
    return () => document.removeEventListener("pointerdown", closeOtherDropdowns);
  }, []);

  const visibleStories = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    const filtered = stories.filter((story) => {
      const matchesSearch = !searchTerm || [
        story.title,
        story.description,
        story.author,
        ...story.tags,
      ].some((value) => value.toLowerCase().includes(searchTerm));
      const matchesTopics = selectedTopics.length === 0
        || selectedTopics.some((topic) => story.tags.includes(topic));
      const matchesType = contentType === "all"
        || (contentType === "watch" ? Boolean(story.videoUrl) : !story.videoUrl);

      return matchesSearch && matchesTopics && matchesType;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "az") return a.title.localeCompare(b.title);
      if (sortBy === "duration") return getReadingMinutes(a.readTime) - getReadingMinutes(b.readTime);
      if (sortBy === "saved") {
        return (b.saveCount + Number(savedStories.includes(b.id)))
          - (a.saveCount + Number(savedStories.includes(a.id)));
      }
      if (sortBy === "read") return b.viewCount - a.viewCount;
      if (sortBy === "liked") return b.likeCount - a.likeCount;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [contentType, query, savedStories, selectedTopics, sortBy]);

  const toggleSaved = (storyId) => {
    setSavedStories((current) => {
      const next = current.includes(storyId)
        ? current.filter((id) => id !== storyId)
        : [...current, storyId];
      localStorage.setItem("savedBlogStories", JSON.stringify(next));
      return next;
    });
  };

  const toggleTopic = (topic) => {
    setDisplayCount(STORIES_PER_PAGE);
    setSelectedTopics((current) => current.includes(topic)
      ? current.filter((item) => item !== topic)
      : [...current, topic]);
  };

  return (
    <div className="blog-editorial">
      <section className="blog-discovery" aria-label="Search and filter stories">
        <label className="blog-search">
          <Search size={19} aria-hidden="true" />
          <span className="sr-only">Search stories and talks</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setDisplayCount(STORIES_PER_PAGE);
            }}
            placeholder="Search stories, speakers, topics..."
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDisplayCount(STORIES_PER_PAGE);
              }}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </label>

        <div className="blog-filter-row" ref={filterRowRef}>
          <FilterDropdown
            icon={<ListVideo size={18} aria-hidden="true" />}
            label="All content"
            value={contentType}
            options={[
              { value: "all", label: "All content" },
              { value: "read", label: "Read" },
              { value: "watch", label: "Watch" },
            ]}
            onChange={(value) => {
              setContentType(value);
              setDisplayCount(STORIES_PER_PAGE);
            }}
          />

          <details className="blog-dropdown">
            <summary>
              <span><Shapes size={18} /></span>
              <strong>{selectedTopics.length ? `${selectedTopics.length} selected` : "All topics"}</strong>
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <div className="blog-dropdown-menu">
              {topicOptions.map((topic) => (
                <label key={topic}>
                  <input
                    type="checkbox"
                    checked={selectedTopics.includes(topic)}
                    onChange={() => toggleTopic(topic)}
                  />
                  <span>{topic}</span>
                </label>
              ))}
              {selectedTopics.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopics([]);
                    setDisplayCount(STORIES_PER_PAGE);
                  }}
                >
                  Clear topics
                </button>
              )}
            </div>
          </details>

          <FilterDropdown
            icon={<Funnel size={18} aria-hidden="true" />}
            label="By date"
            value={sortBy}
            options={sortOptions}
            onChange={(value) => {
              setSortBy(value);
              setDisplayCount(STORIES_PER_PAGE);
            }}
          />
        </div>
      </section>

      {visibleStories.length > 0 ? (
        <>
          <div className="story-grid">
            {visibleStories.slice(0, displayCount).map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                isSaved={savedStories.includes(story.id)}
                onToggleSaved={() => toggleSaved(story.id)}
              />
            ))}
          </div>
          {displayCount < visibleStories.length && (
            <div className="show-more-container">
              <button
                className="show-more-button"
                type="button"
                onClick={() => setDisplayCount((count) => count + STORIES_PER_PAGE)}
              >
                Show more
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="empty-stories">No matches yet. Try a different search or filter.</p>
      )}
    </div>
  );
}

function FilterDropdown({ icon, label, value, options, onChange }) {
  const dropdownRef = useRef(null);
  const selectedOption = options.find((option) => option.value === value);

  return (
    <details className="blog-dropdown" ref={dropdownRef}>
      <summary aria-label={`${label}: ${selectedOption.label}`}>
        <span>{icon}</span>
        <strong>{selectedOption.label}</strong>
        <ChevronDown size={15} aria-hidden="true" />
      </summary>
      <div className="blog-dropdown-menu">
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                onChange(option.value);
                dropdownRef.current.open = false;
              }}
            >
              {option.label}
              {isSelected && <Check size={15} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </details>
  );
}

function StoryCard({ story, isSaved, onToggleSaved }) {
  return (
    <article className="story-card" data-format={story.videoUrl ? "watch" : "read"}>
      <div className="story-image-wrap">
        <Link
          className="story-image-link"
          to={`/blog/${story.slug}`}
          aria-label={`${story.videoUrl ? "Watch" : "Read"} ${story.title}`}
        >
          <img src={story.image} alt="" loading="lazy" />
          {story.videoUrl && (
            <span className="video-badge">
              <Play size={12} fill="currentColor" /> Watch
            </span>
          )}
        </Link>

        <button
          className={`save-button ${isSaved ? "is-saved" : ""}`}
          type="button"
          onClick={onToggleSaved}
          aria-label={
            isSaved ? `Remove ${story.title} from saved stories` : `Save ${story.title}`
          }
          aria-pressed={isSaved}
        >
          <Bookmark
            size={17}
            fill={isSaved ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="story-card-copy">
        <StoryTags tags={story.tags} />
        <h3><Link to={`/blog/${story.slug}`}>{story.title}</Link></h3>
        <StoryMeta story={story} />
      </div>
    </article>
  );
}

function getReadingMinutes(readTime) {
  return Number.parseInt(readTime, 10) || 0;
}

export function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const story = stories.find((item) => item.slug === slug);

  if (!story) {
    return (
      <div className="blog-page">
        <button className="back-link" type="button" onClick={() => navigate("/blog")}>
          <ArrowLeft size={17} /> Back to stories
        </button>
        <h1 className="missing-story">Story not found.</h1>
      </div>
    );
  }

  const embedUrl = getYoutubeEmbedUrl(story.videoUrl);

  return (
    <div className="blog-page blog-detail-page">
      <button className="back-link" type="button" onClick={() => navigate("/blog")}>
        <ArrowLeft size={17} aria-hidden="true" /> Back to all stories
      </button>

      <header className="detail-header">
        <StoryTags tags={story.tags} />
        <h1>{story.title}</h1>
        <p className="detail-description">{story.description}</p>
        <StoryMeta story={story} />
      </header>

      {embedUrl ? (
        <div className="video-frame">
          <iframe
            src={embedUrl}
            title={`Video for ${story.title}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <img className="detail-hero-image" src={story.image} alt="" />
      )}

      <div className="detail-content">
        <p>
          There is a point in every building journey where the plan stops being
          enough. The next step asks for judgment, attention, and the willingness
          to learn in motion.
        </p>
        <p>
          {story.description} The useful work begins when an idea leaves the
          notebook and meets real people, real constraints, and real questions.
        </p>
        <h2>Make the next useful move</h2>
        <p>
          Progress rarely arrives as one dramatic leap. It is built through small
          decisions made with care, shared early, and improved by the people who
          use what you make.
        </p>
        <p>
          That is the invitation behind this story: stay curious, keep the
          feedback loop close, and let the work become clearer through practice.
        </p>
      </div>
    </div>
  );
}

function getYoutubeEmbedUrl(url) {
  if (!url) return null;

  const videoId =
    url.match(/[?&]v=([^&]+)/)?.[1] || url.match(/youtu\.be\/([^?]+)/)?.[1];

  return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
}

function StoryTags({ tags }) {
  return (
    <div className="story-tags">
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  );
}

function StoryMeta({ story }) {
  return (
    <div className="story-meta">
      <span>{story.author}</span>
      <span className="meta-dot" aria-hidden="true">
        /
      </span>
      <span>{story.date}</span>
      <span className="meta-reading">
        <Clock3 size={14} aria-hidden="true" /> {story.readTime}
      </span>
    </div>
  );
}
