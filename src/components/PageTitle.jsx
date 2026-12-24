import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const HOME_TITLE = 'Kamand Prompt | Programming Club, IIT Mandi';

const TITLES = {
  '/': HOME_TITLE,
  '/home': HOME_TITLE,
  '/gsoc': 'GSoC | Kamand Prompt',
  '/teams': 'Team | Kamand Prompt',
  '/compete': 'Compete | Kamand Prompt',
  '/events': 'Events | Kamand Prompt',
  '/resources': 'Resources | Kamand Prompt',
  '/contact': 'Contact | Kamand Prompt',
};

// Sets the browser tab title for the current page
const PageTitle = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = TITLES[pathname.replace(/(.)\/$/, '$1')] ?? 'Page not found | Kamand Prompt';
  }, [pathname]);

  return null;
};

export default PageTitle;
