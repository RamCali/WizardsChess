// Options shown in the flyout when you hover a menu item.
// Each menu: a tagline + items. Each item: [name, short description, icon].
// The FIRST item is shown big as the featured option.

const SUBMENUS = {
  "Play": {
    tagline: "Pick your battle",
    items: [
      ["Play Online", "Match with someone at your level", "bolt"],
      ["Play Bot", "Challenge a computer opponent", "robot"],
      ["Enchanted Chamber", "Stone pieces battle in a torch-lit 3D hall", "wand"],
      ["Play a Friend", "Invite someone you know", "users"],
    ],
  },
  "Puzzles": {
    tagline: "Sharpen your tactics",
    items: [
      ["Daily Puzzle", "One new puzzle every day", "sun"],
      ["Puzzle Rush", "Solve as many as you can", "timer"],
      ["Puzzle Battle", "Race another player", "swords"],
    ],
  },
  "Practice": {
    tagline: "Drill until it's automatic",
    items: [
      ["Endgames", "Master the final moves", "crown"],
      ["Tactics Drills", "Forks, pins and skewers", "target"],
    ],
  },
  "Learn": {
    tagline: "Become a stronger wizard",
    items: [
      ["Lessons", "Step-by-step chess lessons", "cap"],
      ["Rules of Chess", "How every piece moves", "scroll"],
      ["Strategy", "Plans, structure and ideas", "compass"],
    ],
  },
  "Openings": {
    tagline: "Win from move one",
    items: [
      ["Opening Trainer", "Drill your lines", "dumbbell"],
      ["Popular Openings", "Learn the classics", "star"],
    ],
  },
  "Tournaments": {
    tagline: "Compete for glory",
    items: [
      ["Upcoming", "Events starting soon", "calendar"],
      ["Arena", "Play as many games as you can", "flame"],
      ["Knockout", "Win or go home", "swords"],
    ],
  },
  "Leaderboard": {
    tagline: "See who rules the board",
    items: [
      ["Global", "Top players everywhere", "globe"],
      ["Friends", "How you rank among friends", "users"],
      ["This Week", "Biggest climbers this week", "trend"],
    ],
  },
  "Friends": {
    tagline: "Play with your people",
    items: [
      ["Friends List", "See who's online", "users"],
      ["Add Friend", "Find players by name", "userplus"],
      ["Challenges", "Games waiting for you", "swords"],
    ],
  },
  "Community": {
    tagline: "Watch, read and meet other wizards",
    items: [
      ["Watch", "Live games and replays", "monitor"],
      ["Articles", "Guides and stories about chess", "scroll"],
      ["News", "What's happening in the chess world", "globe"],
      ["Clubs", "Join a guild of players", "shield"],
      ["Forums", "Ask questions and talk chess", "chat"],
      ["Streamers", "Players streaming right now", "speaker"],
      ["Members", "Find any player", "search"],
    ],
  },
  "Spellbook": {
    tagline: "Magic for your army",
    items: [
      ["Spells", "Special magic moves", "wand"],
      ["Piece Skins", "Change how your army looks", "brush"],
      ["Board Themes", "Pick your battlefield", "palette"],
    ],
  },
  "Profile": {
    tagline: "Your wizard card",
    items: [
      ["My Profile", "Your player card", "user"],
      ["Stats", "Ratings and records", "chart"],
      ["Game History", "All your games", "clock"],
    ],
  },
  "Settings": {
    tagline: "Make it yours",
    items: [
      ["Board View", "2D or 3D chess", "board"],
      ["Gameplay", "Move confirmation, timers", "sliders"],
      ["Graphics", "Quality and resolution", "monitor"],
      ["Sound", "Music and effects volume", "speaker"],
    ],
  },
  "Help": {
    tagline: "We've got you",
    items: [
      ["How to Play", "The basics in a few minutes", "cap"],
      ["FAQ", "Common questions", "question"],
      ["Report a Bug", "Tell us what went wrong", "bug"],
    ],
  },
};

// Small icons for the options (24x24, drawn with the current text color).
const ICONS = {
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  robot: '<rect x="11" y="1.5" width="2" height="3.5"/><rect x="4" y="5.5" width="16" height="12" rx="3"/><rect x="7" y="18.5" width="10" height="3.5" rx="1"/><circle cx="9" cy="11" r="1.8" fill="#16151a"/><circle cx="15" cy="11" r="1.8" fill="#16151a"/>',
  users: '<circle cx="8.5" cy="7.5" r="3.6"/><path d="M1.5 20c0-4 3.1-7 7-7s7 3 7 7z"/><circle cx="16.8" cy="8.5" r="3" opacity=".7"/><path d="M16.5 13.2c3.5 0 6 2.6 6 6h-5.3c0-2.4-.4-4.3-2.2-5.7.5-.2 1-.3 1.5-.3z" opacity=".7"/>',
  user: '<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21.5c0-4.7 3.8-8 8.5-8s8.5 3.3 8.5 8z"/>',
  userplus: '<circle cx="9" cy="8" r="4"/><path d="M1.5 21c0-4.4 3.4-7.5 7.5-7.5s7.5 3.1 7.5 7.5z"/><path d="M18 7v8M14 11h8" stroke="currentColor" stroke-width="2.4"/>',
  trophy: '<path d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 4.5H3.5a3.5 3.5 0 0 0 3.8 5M17 4.5h3.5a3.5 3.5 0 0 1-3.8 5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="10.8" y="12.5" width="2.4" height="4.5"/><rect x="7" y="17" width="10" height="4" rx="1"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2.5" fill="none" stroke="#16151a" stroke-width="2.2" stroke-linecap="round"/>',
  timer: '<circle cx="12" cy="13.5" r="8.5"/><rect x="9" y="1.5" width="6" height="2.5" rx="1"/><path d="M12 9v5l3 2" fill="none" stroke="#16151a" stroke-width="2.2" stroke-linecap="round"/>',
  chart: '<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="7" width="4" height="14" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>',
  trend: '<path d="M2 18 9 11l4 4 8-8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 6h7v7z"/>',
  board: '<path d="M3 3h9v9H3zM12 12h9v9h-9z"/><path d="M12 3h9v9h-9zM3 12h9v9H3z" opacity=".35"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  swords: '<path d="m3 3 9.5 9.5-2 2L1 5V3zM21 3l-9.5 9.5 2 2L23 5V3z"/><path d="m5 15 4 4-2 2-1.5-1.5L3 22l-1-1 2.5-2.5L3 17zM19 15l-4 4 2 2 1.5-1.5L21 22l1-1-2.5-2.5L21 17z"/>',
  sliders: '<path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/><circle cx="8" cy="6" r="2.8"/><circle cx="16" cy="12" r="2.8"/><circle cx="10" cy="18" r="2.8"/>',
  crown: '<path d="M2 7l5 5 5-8 5 8 5-5-2 12H4z"/><rect x="4" y="20" width="16" height="2.5" rx="1"/>',
  target: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="2"/>',
  redo: '<path d="M20 12a8 8 0 1 1-2.3-5.7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M21 3v7h-7z"/>',
  cap: '<path d="M12 3 1 8.5 12 14l9-4.5V16h2V8.5z"/><path d="M5.5 12.3V17c0 1.8 3 3.5 6.5 3.5s6.5-1.7 6.5-3.5v-4.7L12 15.6z"/>',
  scroll: '<path d="M6 3h12a3 3 0 0 1 3 3v1h-4v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h4V6a3 3 0 0 0-1-3z"/><path d="M10 8h5M10 12h5" stroke="#16151a" stroke-width="1.6" stroke-linecap="round"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="#16151a"/>',
  chat: '<path d="M3 5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H10l-5 4v-4H6a3 3 0 0 1-3-3z"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#16151a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  search: '<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="m15 15 6 6" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  bookmark: '<path d="M6 2h12v20l-6-4.5L6 22z"/>',
  dumbbell: '<rect x="1.5" y="8" width="3" height="8" rx="1"/><rect x="4.5" y="5.5" width="3.5" height="13" rx="1"/><rect x="8" y="10.8" width="8" height="2.4"/><rect x="16" y="5.5" width="3.5" height="13" rx="1"/><rect x="19.5" y="8" width="3" height="8" rx="1"/>',
  star: '<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z"/>',
  pencil: '<path d="M16.5 2.5 21.5 7.5 8 21H3v-5z"/><path d="m14 5 5 5" stroke="#16151a" stroke-width="1.6"/>',
  upload: '<path d="M12 2 5 9h4.5v7h5V9H19z"/><rect x="3" y="18.5" width="18" height="3" rx="1"/>',
  calendar: '<rect x="2.5" y="4" width="19" height="17.5" rx="2.5"/><rect x="6" y="1.5" width="2.5" height="5" rx="1"/><rect x="15.5" y="1.5" width="2.5" height="5" rx="1"/><path d="M2.5 9h19" stroke="#16151a" stroke-width="1.8"/>',
  flame: '<path d="M12 1.5c1 4 5.5 6 5.5 11.5a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4.2 2.5-5.5 0 2 1 3 2 3.5C10.5 7.5 11 4.5 12 1.5z"/><path d="M12 22a3 3 0 0 1-3-3c0-1.8 1.5-3 3-5 1.5 2 3 3.2 3 5a3 3 0 0 1-3 3z" fill="#16151a" opacity=".35"/>',
  flag: '<rect x="3.5" y="2" width="2.5" height="20" rx="1"/><path d="M6 3h13l-3 4.5L19 12H6z"/>',
  medal: '<path d="M7 1.5h4l2.5 6-3.5 1.5zM17 1.5h-4l-1 2.4 2.5 6 2.5-1.4z"/><circle cx="12" cy="15.5" r="6.5"/><path d="m12 12 1.1 2.2 2.4.3-1.8 1.7.5 2.4L12 17.4l-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="#16151a"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3 3.2 3 16.8 0 20M12 2c-3 3.2-3 16.8 0 20" fill="none" stroke="#16151a" stroke-width="1.5"/>',
  puzzle: '<path d="M4 7h4.2a2.4 2.4 0 1 1 4.6 0H17v4.2a2.4 2.4 0 1 1 0 4.6V20h-4.2a2.4 2.4 0 1 0-4.6 0H4v-4.2a2.4 2.4 0 1 0 0-4.6z"/>',
  shield: '<path d="M12 1.5 21 5v6.5c0 5.5-3.8 9.5-9 11-5.2-1.5-9-5.5-9-11V5z"/>',
  wand: '<path d="m3 21 12.5-12.5 2 2L5 23z"/><path d="m17 2 .9 2.6 2.6.9-2.6.9L17 9l-.9-2.6-2.6-.9 2.6-.9zM21 9.5l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/>',
  brush: '<path d="M21 2.5c-4 1.5-9 6-11 9l2.5 2.5c3-2 7.5-7 9-11z"/><path d="M8.5 13 11 15.5c0 3-2.5 6-8 6 1.5-1.5 1-3 1.5-4.5S6.5 13 8.5 13z"/>',
  palette: '<path d="M12 2a10 10 0 0 0 0 20c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 16 15 16h2.5A4.5 4.5 0 0 0 22 11.5C22 6 17.5 2 12 2z"/><circle cx="7" cy="12" r="1.6" fill="#16151a"/><circle cx="9.5" cy="7" r="1.6" fill="#16151a"/><circle cx="15" cy="7" r="1.6" fill="#16151a"/>',
  monitor: '<rect x="1.5" y="3" width="21" height="14" rx="2"/><rect x="10.5" y="17" width="3" height="3"/><rect x="6.5" y="20" width="11" height="2" rx="1"/>',
  speaker: '<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mouse: '<rect x="5.5" y="1.5" width="13" height="21" rx="6.5"/><path d="M12 5v5" stroke="#16151a" stroke-width="2.2" stroke-linecap="round"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  question: '<circle cx="12" cy="12" r="10"/><path d="M9 9.2a3 3 0 1 1 4.3 2.7c-.8.4-1.3 1-1.3 1.9v.7" fill="none" stroke="#16151a" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.3" fill="#16151a"/>',
  bug: '<ellipse cx="12" cy="14" rx="6" ry="7.5"/><circle cx="12" cy="5.5" r="3"/><path d="M2 10h4M18 10h4M2 15h4M18 15h4M3 20.5l3.5-2.5M21 20.5 17.5 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7" fill="none" stroke="#16151a" stroke-width="2"/>',
};
