import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const HOME_TITLE = 'Kamand Prompt | Programming Club, IIT Mandi';

const TITLES = {
  '/': HOME_TITLE,
  '/home': HOME_TITLE,
  '/gsoc': 'GSoC | Kamand Prompt',
  '/teams': 'Team | Kamand Prompt',
  '/alumni': 'Alumni | Kamand Prompt',
  '/compete': 'Compete | Kamand Prompt',
  '/events': 'Events | Kamand Prompt',
  '/resources': 'Resources | Kamand Prompt',
  '/blog': 'Blog | Kamand Prompt',
  '/contact': 'Contact | Kamand Prompt',
};

// Sets the browser tab title for the current page. A blog post replaces it with
// its own title once it has loaded.
const PageTitle = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.startsWith('/blog/') ? '/blog' : pathname.replace(/(.)\/$/, '$1');
    document.title = TITLES[path] ?? 'Page not found | Kamand Prompt';
  }, [pathname]);

  return null;
};

export default PageTitle;
