import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Dropdown } from 'antd';
import { useNotifications } from "../context/notificationContext";
import "../assets/style/header.css";
import { useAuth } from '../context/authContext';
import { SearchBar } from "../components/searchBar";
import cdlLogo from '../assets/img/cdlLogo.png';
import {
  Bell,
  Lightbulb,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Plus,
  Rocket,
  Rss,
  Settings,
  Sun,
  User
} from "lucide-react";

const navItems = [
  { key: "discover", label: "Discover", to: "/discover" },
  { key: "event", label: "Event", to: "/event" },
  { key: "blog", label: "Blog", to: "/blog" },
  { key: "forum", label: "Forum", to: "/feed?mock=1" },
  { key: "debate", label: "Debate", to: "/arena" },
  { key: "sponsor", label: "Sponsor", to: "/sponsor" }
];

const isNavItemActive = (item, pathname, hash) => {
  if (item.key === "about") {
    return (pathname === "/" || pathname === "/home") && hash === "#about";
  }
  if (item.key === "blog") return pathname === "/blog" || pathname.startsWith("/blog/");
  if (item.key === "forum") {
    return ["/forum", "/feed", "/aboutpost"].some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    );
  }
  return pathname === item.to;
};

const Header = ({ onToggleTheme, currentTheme }) => {
  const { unreadCount } = useNotifications();
  const { user, logout, loading } = useAuth();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const activeNavKey = navItems.find((item) => isNavItemActive(item, pathname, hash))?.key;

  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [pathname, hash]);

  const mobileMenuItems = [
    ...navItems.map((item) => ({
      key: `nav-${item.key}`,
      className: activeNavKey === item.key ? "mobile-nav-item-active" : "",
      label: (
        <span
          className="mobile-nav-label"
          aria-current={activeNavKey === item.key ? "page" : undefined}
        >
          {item.label}
        </span>
      ),
    })),
    { type: "divider", key: "nav-divider" },
    ...(user ? [{
      key: "account",
      label: (
        <span className="mobile-nav-action">
          <User className="lucide-icon-dropdown" size={16} />
          <span>Account</span>
        </span>
      ),
    }] : []),
    {
      key: "theme",
      label: (
        <span className="mobile-nav-action">
          {currentTheme ? (
            <Sun className="lucide-icon-dropdown" size={16} />
          ) : (
            <Moon className="lucide-icon-dropdown" size={16} />
          )}
          <span>{currentTheme ? "Light mode" : "Dark mode"}</span>
        </span>
      ),
    },
    ...(user ? [
      { type: "divider", key: "account-divider" },
      {
        key: "sign-out",
        label: (
          <span className="mobile-nav-action mobile-nav-action--sign-out">
            <LogOut className="lucide-icon-dropdown" size={16} />
            <span>Sign out</span>
          </span>
        ),
      },
    ] : []),
  ];

  return (
    <header className="header-container">
      {/* LEFT: CDL Logo */}
      <div className="header-left header-children" onClick={() => navigate('/')}>
        <div className="logo-div">
          <img src={cdlLogo} className="logo-main"/>
        </div>
      </div>

      {/* MIDDLE: Modern Responsive Search Bar */}
      {/* <SearchBar /> */}
      <nav className="nav-header" aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.key}
            className={isNavItemActive(item, pathname, hash) ? "nav-header__link is-active" : "nav-header__link"}
            to={item.to}
            aria-current={isNavItemActive(item, pathname, hash) ? "page" : undefined}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      {/* RIGHT: Actions (Theme, Notifications, Create, Profile) */}
      <div className="header-right header-children">
        {/* Dark/Light Theme Switcher (Desktop only) */}
        <button
          className="button-bar-icon not-mobile-tool header-icon-btn"
          type="button"
          onClick={onToggleTheme}
          aria-label={currentTheme ? "Switch to light mode" : "Switch to dark mode"}
          title={currentTheme ? "Light mode" : "Dark mode"}
        >
          {currentTheme ? (
            <Moon className="bar-icon lucide-icon-hr" size={19} />
          ) : (
            <Sun className="bar-icon lucide-icon-hr" size={19} />
          )}
        </button>

        {/* Notifications */}
        {user && <button
          className="button-bar-icon header-icon-btn noti-btn"
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell className="lucide-icon-hr" size={19} />
          {unreadCount > 0 && (
            <span className="badge-noti">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>}
        

       
        {/* Create Dropdowns: Desktop pill & Mobile compact */}
        {/* <CreateDropDown /> */}
        {/* <CreateDropDownMin /> */}

        
        {!loading && !user && (
          <button
            className="header-signin-btn"
            type="button"
            onClick={() => navigate("/login")}
          >
            Sign in
          </button>
        )}
         <Dropdown
          menu={{
            items: mobileMenuItems,
            onClick: ({ key }) => {
              const navItem = navItems.find((item) => `nav-${item.key}` === key);
              if (navItem) {
                navigate(navItem.to);
              } else if (key === "account") {
                navigate("/account");
              } else if (key === "theme") {
                onToggleTheme();
              } else if (key === "sign-out") {
                logout();
                navigate("/login");
              }
              setIsMobileMenuOpen(false);
            },
          }}
          trigger={["click"]}
          open={isMobileMenuOpen}
          onOpenChange={setIsMobileMenuOpen}
          classNames={{ root: "profile-dropdown mobile-nav-dropdown" }}
          placement="bottomRight"
        >
          <button
            className="header-icon-btn mobile-menu-trigger"
            type="button"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            title="Menu"
          >
            <Menu className="lucide-icon-hr" size={19} />
          </button>
        </Dropdown>

        {/* User Profile */}
        {!loading && user && (
          <ProfileDropDown theme={currentTheme} toggleTheme={onToggleTheme} />
        )}
      </div>
    </header>
  );
};

const useUploadItems = () => {
  const navigate = useNavigate();
  return [
    {
      label: (
        <li onClick={() => navigate('/create/content')}>
          <Rss className="lucide-icon-dropdown" size={16} /> <span>Feed</span>
        </li>
      ),
      key: '0'
    },
    {
      label: (
        <li onClick={() => navigate('/create/confession')}>
          <Lightbulb className="lucide-icon-dropdown" size={16} /> <span>Brainstorm</span>
        </li>
      ),
      key: '1'
    },
    {
      label: (
        <li onClick={() => navigate('/create/question')}>
          <Rocket className="lucide-icon-dropdown" size={16} /> <span>Raise Team</span>
        </li>
      ),
      key: '3'
    },
  ];
};

const CreateDropDown = () => {
  const items = useUploadItems();
  return (
    <Dropdown
      menu={{ items }}
      trigger={['click']}
      classNames={{ root: "profile-dropdown create-dropdown" }}
      placement="bottomRight"
    >
      <button
        className="button-create-icon not-mobile-tool"
        type="button"
        aria-label="Create content"
      >
        <Plus size={16} strokeWidth={2.5} />
        <span>Create</span>
      </button>
    </Dropdown>
  );
};

const CreateDropDownMin = () => {
  const items = useUploadItems();
  return (
    <Dropdown
      menu={{ items }}
      trigger={['click']}
      classNames={{ root: "profile-dropdown create-dropdown" }}
      placement="bottomRight"
    >
      <button
        className="button-create-icon-min mobile-tool"
        type="button"
        aria-label="Create content"
      >
        <Plus size={18} strokeWidth={2.5} />
      </button>
    </Dropdown>
  );
};

// Profile Dropdown
const ProfileDropDown = ({ theme, toggleTheme }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const userId = user?.id;
  const avatar = user?.avatar_url;
  const [imgError, setImgError] = useState(false);

  const menuItems = [
    {
      label: (
      <li onClick={() => navigate("/account", { state: { userId } })}>
          <User className="lucide-icon-dropdown" size={16} /> <span>View Account</span>
        </li>
      ),
      key: "1",
    },
    {
      label: (
        <li
          onClick={(e) => {
            toggleTheme();
            e.stopPropagation();
          }}
        >
          {theme ? (
            <Sun className="lucide-icon-dropdown" size={16} />
          ) : (
            <Moon className="lucide-icon-dropdown" size={16} />
          )}
          <span>{theme ? "Light Mode" : "Dark Mode"}</span>
        </li>
      ),
      key: "2",
    },
    {
      label: (
        <li onClick={() => navigate("/feedback")}>
          <MessageSquareText className="lucide-icon-dropdown" size={16} /> <span>Feedback</span>
        </li>
      ),
      key: "3",
    },
    {
      label: (
        <li onClick={() => navigate("/feedback")}>
          <Settings className="lucide-icon-dropdown" size={16} /> <span>Settings</span>
        </li>
      ),
      key: "4",
    },
    {
      label: <hr className="dropdown-divider" />,
      key: "5",
    },
    {
      label: (
        <li
          className="logout-li"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <LogOut className="lucide-icon-dropdown" size={16} />           <span>Sign out</span>
        </li>
      ),
      key: "6",
    },
  ];

  return (
    <Dropdown
      menu={{ items: menuItems }}
      trigger={["click"]}
      classNames={{ root: "profile-dropdown" }}
      placement="bottomRight"
    >
      <button className="profile-btn-trigger not-mobile-tool" type="button" aria-label="Profile menu">
        {avatar && !imgError ? (
          <img
            src={avatar}
            className="profile-div-img"
            alt={user?.username || "profile"}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="profile-avatar-fallback">
            <User size={18} strokeWidth={2} />
          </div>
        )}
      </button>
    </Dropdown>
  );
};

export default Header;
