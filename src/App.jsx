import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import VisitBadge from './components/VisitBadge.jsx';
import MeshBackground from './components/background/MeshBackground.jsx';
import MobileNav from './components/mobile/MobileNav.jsx';
import EditBar from './components/edit/EditBar.jsx';
import { EditContext } from './components/edit/EditContext.jsx';
import { ToastProvider, useToast } from './components/toast/Toast.jsx';
import { loadSaved, saveContent, setIn, downloadContentFile } from './lib/content.js';
import { fontStack, DEFAULT_FONT } from './lib/fonts.js';

const THEME_KEY = 'vincent-portfolio-theme';

function Portfolio() {
  const toast = useToast();
  const [content, setContent] = useState(loadSaved);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    // Browser tab icon: white logo on dark, black logo on light
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement('link');
      icon.rel = 'icon';
      icon.type = 'image/png';
      document.head.appendChild(icon);
    }
    icon.href = theme === 'dark' ? '/logo-white-v3.png' : '/logo-black-v3.png';
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* theme resets on reload */
    }
  }, [theme]);

  // Apply the chosen font to the whole site
  useEffect(() => {
    document.documentElement.style.setProperty('--font', fontStack(content.font || DEFAULT_FONT));
  }, [content.font]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  // Leaving edit mode without saving throws away the unsaved changes
  const leaveEdit = useCallback(() => {
    setContent(loadSaved());
    setEditing(false);
    toast.info('Edit mode closed. Unsaved changes were discarded.');
  }, [toast]);

  // Turns edit mode on or off. Alt + Shift + V on a computer, the pencil button on a phone.
  const toggleEdit = () => {
    if (editing) {
      leaveEdit();
    } else {
      setEditing(true);
      toast.info('Edit mode on. Tap any highlighted text to change it.');
    }
  };

  // Alt + Shift + V toggles edit mode. Escape leaves it.
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyV') {
        e.preventDefault();
        toggleEdit();
      } else if (e.key === 'Escape' && editing) {
        leaveEdit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, leaveEdit, toast, toggleEdit]);

  const updateField = useCallback((path, value) => {
    setContent((current) => setIn(current, path, value));
  }, []);

  // Save waits briefly so the wobble is visible, then stores the changes
  const save = () => {
    const snapshot = content;
    setSaving(true);
    window.setTimeout(() => {
      const ok = saveContent(snapshot);
      setSaving(false);
      if (ok) {
        setEditing(false);
        toast.success('Changes saved');
      } else {
        toast.error('Could not save in this browser. Use Export file instead.');
      }
    }, 800);
  };

  const discard = () => {
    setContent(loadSaved());
    setEditing(false);
    toast.info('Changes discarded');
  };

  const exportFile = () => {
    downloadContentFile(content);
    toast.info('portfolio.js downloaded. Replace src/data/portfolio.js with it to keep these changes in the code.');
  };

  const contextValue = useMemo(() => ({ editing, updateField }), [editing, updateField]);

  return (
    <EditContext.Provider value={contextValue}>
      <div className={`app${editing ? ' edit-mode' : ''}${saving ? ' is-saving' : ''}`}>
        <MeshBackground />
        <Sidebar content={content} theme={theme} onToggleTheme={toggleTheme} onToggleEdit={toggleEdit} />
        <main className="main">
          <Home content={content} />
        </main>
        <VisitBadge />
        <MobileNav nav={content.nav} />
        {editing && (
          <EditBar
            saving={saving}
            onSave={save}
            onDiscard={discard}
            onExport={exportFile}
            font={content.font || DEFAULT_FONT}
            onFontChange={(id) => updateField(['font'], id)}
          />
        )}
      </div>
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
