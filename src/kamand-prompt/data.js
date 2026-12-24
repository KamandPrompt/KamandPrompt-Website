// Terminal configuration and commands for Kamand Prompt
import { getAlumni, getEvents, getTeam, getGsoc, getCompete, getPosts, getProjects, getResources } from '../api';
import { formatDate, splitEvents } from '../eventDates';
import { MAX_PROJECTS } from '../githubProjects';
import { CLUB_EMAIL, GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL, WEBSITE_URL } from '../siteConfig';
import { countGsocSelections, countMembers } from '../stats';

// "https://www.example.com/page/" -> "example.com/page"
const short = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export const ASCII_ART = {
  logo: `
 _  __                                 _   ____                            _   
| |/ /__ _ _ __ ___   __ _ _ __   __| | |  _ \\ _ __ ___  _ __ ___  _ __ | |_ 
| ' // _\` | '_ \` _ \\ / _\` | '_ \\ / _\` | | |_) | '__/ _ \\| '_ \` _ \\| '_ \\| __|
| . \\ (_| | | | | | | (_| | | | | (_| | |  __/| | | (_) | | | | | | |_) | |_ 
|_|\\_\\__,_|_| |_| |_|\\__,_|_| |_|\\__,_| |_|   |_|  \\___/|_| |_| |_| .__/ \\__|
                                                                  |_|        
`,
  cow: (text) => `
  ${'_'.repeat(text.length + 2)}
 < ${text} >
  ${'-'.repeat(text.length + 2)}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||
`,
  fastfetch: `
       .---.        ${CLUB_EMAIL}
      /     \\       ----------------------
      \\.@-@./       OS: KamandPrompt
      /\`\\_/\`\\       Host: Programming Club IIT Mandi
     //  _  \\\\      Kernel: Kamand kernel
    | \\     )|_     Uptime: Since 2014
   /\`\\_\`>  <_/ \\    Shell: Kamand shell
   \\__/'---'\\__/    Terminal: Kamand Prompt
`,
};

// Files readable with `cat`, showing the same data as the pages
const DATA_FILES = {
  __proto__: null, // so `cat constructor` finds nothing
  'gsoc.json': getGsoc,
  'compete.json': getCompete,
  'events.json': getEvents,
  'resources.json': getResources,
  'team.json': getTeam,
  'alumni.json': getAlumni,
  'posts.json': getPosts,
  'projects.json': getProjects,
};

export const COMMANDS = {
  __proto__: null, // so typing `constructor` is an unknown command
  ls: {
    description: 'List directory content',
    execute: async () => {
      const dirs = ['home/', 'gsoc/', 'teams/', 'alumni/', 'contact/', 'compete/', 'events/', 'resources/', 'blog/'];
      const files = Object.keys(DATA_FILES);
      const all = [...dirs, ...files].sort().join('   ');
      return {
        output: all,
        type: 'info'
      };
    }
  },
  cat: {
    description: 'Read file content',
    execute: async (args) => {
      if (!args) {
        return {
          output: 'usage: cat [file]',
          type: 'error'
        };
      }
      const loadFile = DATA_FILES[args.trim().toLowerCase()];
      if (loadFile) {
        try {
          return {
            output: JSON.stringify(await loadFile(), null, 2),
            type: 'info'
          };
        } catch {
          return {
            output: `cat: ${args}: Could not load file, try again later`,
            type: 'error'
          };
        }
      }

      return {
        output: `cat: ${args}: No such file or directory`,
        type: 'error'
      };
    }
  },
  events: {
    description: 'List events',
    execute: async () => {
      try {
        const data = await getEvents();
        const { upcoming, past } = splitEvents(data.events);
        const list = (events) =>
          events.map((e, i) => `${i + 1}. ${e.title}\n   └─ ${formatDate(e.date)} | ${e.category}\n\n`).join('');
        let output = `\nUPCOMING EVENTS\n━━━━━━━━━━━━━━━━━━━━━━\n\n${list(upcoming) || 'Nothing scheduled right now.\n\n'}`;
        output += `PAST EVENTS\n━━━━━━━━━━━━━━━━━━━━━━\n\n${list(past.slice(0, 5))}`;
        output += `Type 'cd events' to see the full list!`;
        return { output, type: 'info' };
      } catch {
        return { output: 'Visit /events page for event details.', type: 'info' };
      }
    }
  },
  compete: {
    description: 'List upcoming competitions',
    execute: async () => {
      try {
        const data = await getCompete();
        const comps = data.competitions?.slice(0, 5) || [];
        let output = `\nCOMPETITIONS\n━━━━━━━━━━━━━━━━\n\n`;
        comps.forEach((c, i) => {
          output += `${i + 1}. ${c.name}\n   └─ ${c.typicalMonth} | ${c.category}\n\n`;
        });
        output += `Type 'cd compete' to see the full list!`;
        return { output, type: 'info' };
      } catch {
        return { output: 'Visit /compete page for competition details.', type: 'info' };
      }
    }
  },
  resources: {
    description: 'List learning resources',
    execute: async () => {
      try {
        const data = await getResources();
        const categories = data.categories || [];
        let output = `\nLEARNING RESOURCES\n━━━━━━━━━━━━━━━━━━━━━━\n\n`;
        categories.forEach((c, i) => {
          output += `${i + 1}. ${c.name}\n   └─ ${c.resources?.length || 0} resources\n\n`;
        });
        output += `Type 'cd resources' to see all resources!`;
        return { output, type: 'info' };
      } catch {
        return { output: 'Visit /resources page for learning materials.', type: 'info' };
      }
    }
  },
  help: {
    description: 'Display all available commands',
    execute: () => ({
      output: `
Available Commands:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

INFO COMMANDS
  help        Show this help message
  compete     List competitions
  events      List events
  resources   List learning resources
  about       About Kamand Prompt
  team        Meet our team
  contact     Contact information
  socials     Social media links
  gsoc        GSoC selections info
  blog        List blog posts
  projects    Our projects
  skills      Tech stack we use
  join        How to join us
  ls          List files & directories
  cat [file]  Read file content

NAVIGATION
  cd [dir]    Navigate to directory (page)
              Ex: cd gsoc, cd teams, cd resources

FUN COMMANDS
  whoami      Who are you?
  date        Current date & time
  echo [msg]  Echo a message
  cowsay [msg] Cow says something
  fastfetch   System information
  sudo [cmd]  Try running as root 
  rm -rf /    Delete everything... or not
  matrix      Enter the matrix
  clear       Clear terminal
  exit        Close terminal
  history     Command history

Type any command and press Enter!
Press \` on any page to open this terminal, Esc to close it.
`,
      type: 'success'
    })
  },
  about: {
    description: 'About Kamand Prompt',
    execute: async () => {
      const members = await getTeam().then(countMembers).catch(() => null);
      const membersLine = members === null ? '' : `│${`  Members: ${members}`.padEnd(45)}│\n`;
      return {
        output: `
┌─────────────────────────────────────────────┐
│           KAMAND PROMPT                     │
│     The Programming Club @ IIT Mandi        │
├─────────────────────────────────────────────┤
│                                             │
│  We are a community of passionate coders,   │
│  innovators, and tech enthusiasts.          │
│                                             │
│  Mission: Foster coding culture             │
│  Est: 2014                                  │
│  Home: IIT Mandi, Kamand Campus             │
${membersLine}│                                             │
│  We organize workshops, hackathons,         │
│  coding competitions, and contribute        │
│  to open source projects.                   │
│                                             │
└─────────────────────────────────────────────┘
`,
        type: 'info'
      };
    }
  },

  team: {
    description: 'Meet our team',
    execute: async () => {
      try {
        const data = await getTeam();
        let output = `\nTEAM KAMAND PROMPT\n━━━━━━━━━━━━━━━━━━━━━\n\n`;
        const headings = {
          'Coordinator': 'COORDINATOR',
          'Co coordinators': 'CO-COORDINATORS',
          'Domain Leads': 'DOMAIN LEADS',
        };
        Object.entries(headings).forEach(([role, heading]) => {
          const members = data.roles.find(r => r.role === role)?.members || [];
          if (members.length > 0) {
            output += `>  ${heading}\n`;
            members.forEach(m => output += `    └─ ${m.name}\n`);
            output += `\n`;
          }
        });
        output += `Type 'cd teams' to see full team page!`;
        return { output, type: 'info' };
      } catch {
        return { output: 'Visit /teams page for team details.', type: 'info' };
      }
    }
  },

  contact: {
    description: 'Contact information',
    execute: async () => {
      const team = await getTeam().catch(() => null);
      const coordinator = team?.roles.find((r) => r.role === 'Coordinator')?.members[0];
      const phoneLine = coordinator?.phone ? `Phone: ${coordinator.phone} (${coordinator.name})\n` : '';
      return {
        output: `
CONTACT US
━━━━━━━━━━━━━

Email: ${CLUB_EMAIL}
${phoneLine}Location: IIT Mandi, Kamand, HP

Online:
   └─ Website: ${WEBSITE_URL}

Type 'socials' to see our social links!
`,
        type: 'info'
      };
    }
  },

  socials: {
    description: 'Social media links',
    execute: () => ({
      output: `
FOLLOW US
━━━━━━━━━━━━

Instagram: @kamandprompt
   └─ ${short(INSTAGRAM_URL)}

LinkedIn: Programming Club IIT Mandi
   └─ ${short(LINKEDIN_URL)}

GitHub: KamandPrompt
   └─ ${short(GITHUB_URL)}

Join our community! Type 'join' to learn how.
`,
      type: 'info'
    })
  },

  blog: {
    description: 'List blog posts',
    execute: async () => {
      try {
        const { posts } = await getPosts();
        let output = `\nBLOG\n━━━━━━━━━━━━━━━\n\n`;
        posts.slice(0, 5).forEach((post, i) => {
          output += `${i + 1}. ${post.title}\n   └─ ${post.author} | ${formatDate(post.date)}\n\n`;
        });
        output += `Type 'cd blog' to read them!`;
        return { output, type: 'info' };
      } catch {
        return { output: 'Visit /blog page to read our posts.', type: 'info' };
      }
    }
  },

  gsoc: {
    description: 'GSoC info',
    execute: async () => {
      try {
        const data = await getGsoc();
        const years = data.years || [];
        const totalSelections = countGsocSelections(data);
        let output = `\nGOOGLE SUMMER OF CODE\n━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
        output += `Total Selections: ${totalSelections}\n\n`;
        output += `By Year:\n`;
        years.slice(0, 4).forEach(y => {
          output += `  > ${y.year} - ${y.selections?.length || 0} selections\n`;
          y.selections?.slice(0, 2).forEach(s => {
            output += `     └─ ${s.name}${s.organization ? ` (${s.organization})` : ''}\n`;
          });
          if (y.selections?.length > 2) output += `     ... and ${y.selections.length - 2} more\n`;
          output += `\n`;
        });
        output += `Type 'cd gsoc' to see all selections!`;
        return { output, type: 'success' };
      } catch {
        return { output: 'Visit /gsoc page for GSoC details.', type: 'info' };
      }
    }
  },

  projects: {
    description: 'Our projects',
    execute: async () => {
      try {
        const projects = (await getProjects()).slice(0, MAX_PROJECTS);
        let output = `\nOUR PROJECTS\n━━━━━━━━━━━━━━━\n\n`;
        projects.forEach((p, i) => {
          output += `${i + 1}. ${p.title}\n   └─ ${p.description.substring(0, 80)}...\n\n`;
        });
        output += `Visit: ${short(GITHUB_URL)}`;
        return { output, type: 'info' };
      } catch {
        return { output: `Visit ${short(GITHUB_URL)} for our projects.`, type: 'info' };
      }
    }
  },

  skills: {
    description: 'Tech stack',
    execute: () => ({
      output: `
TECH STACK WE USE
━━━━━━━━━━━━━━━━━━━━

Frontend:
  > React, Next.js, Vue
  > Tailwind CSS, Framer Motion

Backend:
  > Node.js, Express
  > Python, FastAPI, Django
  > Java, Spring Boot

Mobile:
  > React Native, Flutter

AI/ML:
  > PyTorch, TensorFlow
  > Hugging Face, LangChain

DevOps:
  > Docker, Kubernetes
  > AWS, GCP, Azure
`,
      type: 'info'
    })
  },

  join: {
    description: 'How to join',
    execute: () => ({
      output: `
JOIN KAMAND PROMPT!
━━━━━━━━━━━━━━━━━━━━━━

Eligibility:
  ✓ IIT Mandi student
  ✓ Passion for coding
  ✓ Willingness to learn
  ✓ Sophomore

How to join:
  1. Follow us on Instagram @kamandprompt
  2. Attend our sessions and events
  3. Contribute to our projects
  4. Participate in recruitment

We recruit at the start of each year.

Follow: ${short(INSTAGRAM_URL)}
Query: ${CLUB_EMAIL}
`,
      type: 'success'
    })
  },

  whoami: {
    description: 'Who are you?',
    execute: () => ({
      output: 'A curious visitor exploring Kamand Prompt',
      type: 'info'
    })
  },

  date: {
    description: 'Current date',
    execute: () => ({
      output: new Date().toString(),
      type: 'info'
    })
  },

  fastfetch: {
    description: 'System info',
    execute: () => ({
      output: ASCII_ART.fastfetch,
      type: 'info'
    })
  },

  clear: {
    description: 'Clear terminal',
    execute: () => ({
      output: '__CLEAR__',
      type: 'clear'
    })
  },

  exit: {
    description: 'Close terminal',
    execute: () => ({
      output: '__EXIT__',
      type: 'exit'
    })
  },

  matrix: {
    description: 'Enter the matrix',
    execute: () => ({
      output: `
⠀⠀⠀⠀⠀⠀⢀⣤⣶⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣶⣤⡀⠀⠀⠀⠀⠀⠀
Wake up, Neo...
The Matrix has you...
Follow the white rabbit.

01001011 01100001 01101101 01100001 01101110 01100100
01010000 01110010 01101111 01101101 01110000 01110100

Knock, knock, Neo.
`,
      type: 'success'
    })
  },

  history: {
    description: 'Command history',
    execute: (_, history) => ({
      output: history.length > 0
        ? history.map((cmd, i) => `  ${i + 1}  ${cmd}`).join('\n')
        : 'No commands in history yet.',
      type: 'info'
    })
  },
};

// Virtual File System


// Special command handlers
export const handleSpecialCommands = (input, history) => {
  const parts = input.trim().split(' ');
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1).join(' ');

  // Echo command
  if (cmd === 'echo') {
    return {
      output: args || '',
      type: 'info'
    };
  }

  // Cowsay command
  if (cmd === 'cowsay') {
    const text = args || 'Moo! Join Kamand Prompt!';
    return {
      output: ASCII_ART.cow(text),
      type: 'info'
    };
  }

  // Sudo command
  if (cmd === 'sudo') {
    return {
      output: `Password: ********
Sorry, user is not in the sudoers file. This incident will be reported.`,
      type: 'error'
    };
  }

  // rm -rf command
  if (input.includes('rm') && input.includes('-rf')) {
    return {
      output: `System protected !
Permission denied: Cannot delete the KPverse.

Maybe try 'help' instead?`,
      type: 'error'
    };
  }

  // CD navigation
  if (cmd === 'cd') {
    // Strip trailing slash if present (e.g., 'teams/' -> 'teams')
    const target = args.toLowerCase().replace(/\/$/, '');

    const routes = {
      __proto__: null,
      'home': '/home',
      '~': '/home',
      '/': '/home',
      'gsoc': '/gsoc',
      'team': '/teams',
      'teams': '/teams',
      'alumni': '/alumni',
      'blog': '/blog',
      'contact': '/contact',
      'compete': '/compete',
      'hackathons': '/compete',
      'events': '/events',
      'resources': '/resources',
    };

    if (routes[target]) {
      return {
        output: `Navigating to ${target}...`,
        type: 'navigate',
        route: routes[target]
      };
    }
    return {
      output: `cd: no such directory: ${args}`,
      type: 'error'
    };
  }

  // History command
  if (cmd === 'history') {
    return COMMANDS.history.execute(null, history);
  }

  // Check if it's a registered command
  if (COMMANDS[cmd]) {
    return COMMANDS[cmd].execute(args, history);
  }

  // Unknown command
  return {
    output: `command not found: ${cmd}
Type 'help' for available commands.`,
    type: 'error'
  };
};

export const WELCOME_MESSAGE = `
Welcome to Kamand Prompt Terminal
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Type 'help'
`;
