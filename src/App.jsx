import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import VisitBadge from './components/VisitBadge.jsx';
import MobileNav from './components/mobile/MobileNav.jsx';
import MeshBackground from './components/background/MeshBackground.jsx';
import EditBar from './components/edit/EditBar.jsx';
import LoginModal from './components/auth/LoginModal.jsx';
import TechEditor from './components/tech/TechEditor.jsx';
import Splash from './components/loading/Splash.jsx';
import { EditContext } from './components/edit/EditContext.jsx';
import { ToastProvider, useToast } from './components/toast/Toast.jsx';
import { defaultContent } from './data/portfolio.js';
import { setIn, exportSiteUpdate } from './lib/content.js';
import { fontStack, DEFAULT_FONT } from './lib/fonts.js';
import { fetchContent, saveContent, logout, me } from './api/client.js';

const THEME_KEY = 'vincent-portfolio-theme';
const CACHE_KEY = 'vincent-portfolio-cache';

// Fills in any fields missing from older saved content
function mergeContent(saved) {
  return {
    ...defaultContent,
    ...saved,
    profile: { ...defaultContent.profile, ...saved.profile },
    social: { ...defaultContent.social, ...saved.social },
  };
}

// The last content this browser saw. Lets a return visit show the site immediately.
function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? mergeContent(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeCache(content) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(content));
  } catch {
    /* storage full or unavailable: the site just loads from the server */
  }
}

function Portfolio() {
  const toast = useToast();
  const [cached] = useState(() => readCache());
  const [content, setContent] = useState(cached || defaultContent);
  const [savedContent, setSavedContent] = useState(cached || defaultContent);
  const [loaded, setLoaded] = useState(Boolean(cached));
  const editingRef = useRef(false);
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [splashGone, setSplashGone] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    editingRef.current = editing;
  }, [editing]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [techName, setTechName] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // Load the saved site from the server, and check whether this browser is logged in.
  // The skeleton shows until this finishes, so the default content never flashes first.
  useEffect(() => {
    let cancelled = false;
    fetchContent()
      .then(({ content: saved }) => {
        if (cancelled) return;
        const merged = saved ? mergeContent(saved) : defaultContent;
        writeCache(merged);
        setSavedContent(merged);
        // Don't replace what someone is editing right now
        if (!editingRef.current) setContent(merged);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        toast.error('Could not reach the server. Showing the default content.');
        setLoaded(true);
      });
    me()
      .then(() => !cancelled && setLoggedIn(true))
      .catch(() => !cancelled && setLoggedIn(false));
    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* theme resets on reload */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font', fontStack(content.font || DEFAULT_FONT));
  }, [content.font]);

  // Browser tab icon: white logo on dark, black logo on light
  useEffect(() => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement('link');
      icon.rel = 'icon';
      icon.type = 'image/png';
      document.head.appendChild(icon);
    }
    icon.href = theme === 'dark' ? '/logo-white-v3.png' : '/logo-black-v3.png';
  }, [theme]);

  // The opening screen stays long enough for the logo to finish drawing and filling, even if the content loads sooner
  useEffect(() => {
    const timer = setTimeout(() => setMinTimeDone(true), 1450);
    return () => clearTimeout(timer);
  }, []);

  // Switching mode: the new theme spreads out from the button like water.
  // Browsers without that support get a smooth fade instead.
  const toggleTheme = (event) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduce) {
      document.documentElement.classList.add('theme-fade');
      document.documentElement.setAttribute('data-theme', next);
      setTheme(next);
      setTimeout(() => document.documentElement.classList.remove('theme-fade'), 650);
      return;
    }

    const x = event?.clientX ?? window.innerWidth / 2;
    const y = event?.clientY ?? window.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        document.documentElement.setAttribute('data-theme', next);
        setTheme(next);
      });
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  };

  const enterEdit = () => {
    setEditing(true);
    toast.info('Edit mode on. Click any highlighted text to change it.');
  };

  const leaveEdit = useCallback(() => {
    setContent(savedContent);
    setEditing(false);
    toast.info('Edit mode closed. Unsaved changes were discarded.');
  }, [savedContent, toast]);

  // Alt + Shift + V: log in first if needed, then edit. Escape leaves edit mode.
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyV') {
        e.preventDefault();
        if (editing) leaveEdit();
        else if (loggedIn) enterEdit();
        else setLoginOpen(true);
      } else if (e.key === 'Escape' && editing) {
        leaveEdit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, loggedIn, leaveEdit]);

  const updateField = useCallback((path, value) => {
    setContent((current) => setIn(current, path, value));
  }, []);

  // Saves to the database. The short wait keeps the saving animation visible.
  const save = async () => {
    setSaving(true);
    try {
      await Promise.all([saveContent(content), new Promise((resolve) => setTimeout(resolve, 800))]);
      setSavedContent(content);
      setEditing(false);
      toast.success('Changes saved. Everyone sees them after a refresh.');
    } catch (err) {
      if (err.status === 401) {
        setLoggedIn(false);
        setEditing(false);
        setLoginOpen(true);
        toast.error('Your session ended. Log in again to save.');
      } else {
        toast.error(err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setContent(savedContent);
    setEditing(false);
    toast.info('Changes discarded');
  };

  const exportFile = () => {
    exportSiteUpdate(content);
    toast.info('Backup downloaded.');
  };

  const logoutNow = async () => {
    await logout().catch(() => {});
    setLoggedIn(false);
    setEditing(false);
    setContent(savedContent);
    toast.info('Logged out');
  };

  const onLoginSuccess = () => {
    setLoggedIn(true);
    setLoginOpen(false);
    enterEdit();
  };

  const contextValue = useMemo(
    () => ({ editing, updateField, techs: content.techs || {}, openTech: setTechName }),
    [editing, updateField, content.techs]
  );

  return (
    <EditContext.Provider value={contextValue}>
      <div className={`app${editing ? ' edit-mode' : ''}${saving ? ' is-saving' : ''}`}>
        <MeshBackground />
        {loaded ? (
          <>
            <Sidebar content={content} theme={theme} onToggleTheme={toggleTheme} />
            <main className="main">
              <Home content={content} />
            </main>
            {loggedIn && <VisitBadge />}
            <MobileNav nav={content.nav} />
          </>
        ) : null}
        {!splashGone && <Splash leaving={loaded && minTimeDone} onGone={() => setSplashGone(true)} />}
        {editing && (
          <EditBar
            saving={saving}
            onSave={save}
            onDiscard={discard}
            onExport={exportFile}
            onLogout={logoutNow}
            font={content.font || DEFAULT_FONT}
            onFontChange={(id) => updateField(['font'], id)}
          />
        )}
      </div>
      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} onSuccess={onLoginSuccess} />}
      {techName && (
        <TechEditor
          name={techName}
          current={(content.techs || {})[techName.trim().toLowerCase()]}
          onClose={() => setTechName(null)}
          onSave={(value) => {
            updateField(['techs', techName.trim().toLowerCase()], value);
            setTechName(null);
          }}
        />
      )}
    </EditContext.Provider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Portfolio />
    </ToastProvider>
  );
}
