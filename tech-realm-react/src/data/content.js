export const conversations = {
  explore: [
    "I like solving puzzles and making things work.",
    "That’s a useful place to start. Would you rather build an interface people use, or explore how things work behind the scenes?",
  ],
  career: [
    "I’m curious about becoming a frontend developer.",
    "Let’s explore that. What interests you about it: designing how a page looks, or making it respond to someone’s actions?",
  ],
};
export const careers = {
  frontend: {
    title: "Frontend developer",
    why: "For an interest in making things people can see and use.",
    skills: "HTML · CSS · JavaScript",
    activity: "Build a page about something you enjoy.",
  },
  data: {
    title: "Data analyst",
    why: "For an interest in patterns, questions, and what numbers can reveal.",
    skills: "Spreadsheets · SQL · Data visualization",
    activity: "Find a pattern in a small public dataset.",
  },
  quality: {
    title: "Quality assurance engineer",
    why: "For an interest in investigating problems and checking how things work.",
    skills: "Test cases · Logic · Clear documentation",
    activity: "Write test cases for a familiar sign-in form.",
  },
};
export const interests = {
  security: [
    "Cyber security",
    "Explore how to protect systems and investigate digital risks.",
    "Networking · Security concepts · Investigation",
  ],
  cloud: [
    "Cloud engineering",
    "Explore how applications run on connected infrastructure.",
    "Cloud concepts · Networking · Deployment",
  ],
  frontend: [
    "Frontend developer",
    "Build interfaces people can see and use.",
    "HTML · CSS · JavaScript",
  ],
  data: [
    "Data analyst",
    "Explore patterns and turn questions into insights.",
    "Spreadsheets · SQL · Visualization",
  ],
  game: [
    "Game developer",
    "Bring interactive worlds and playful ideas to life.",
    "Game logic · Programming · Prototyping",
  ],
  backend: [
    "Backend developer",
    "Explore the systems working behind an interface.",
    "APIs · Databases · Programming",
  ],
  design: [
    "UX designer",
    "Explore how people experience a digital product.",
    "Research · Wireframes · Prototyping",
  ],
  quality: [
    "QA engineer",
    "Investigate problems and test how things work.",
    "Test cases · Logic · Documentation",
  ],
};
export const experienceContent = {
  story: [
    "YOUR STORY STARTS HERE",
    "Explore a world. Find your direction.",
    "Choose the story game experience to learn through an unfolding journey across Tech Realm’s five technology paths.",
    "#waitlist",
    "Request story game access",
  ],
  pdl: [
    "ONE PROBLEM. ONE STEP AT A TIME.",
    "Think it through. Try it out.",
    "Choose PDL to practise breaking a problem into steps, testing your logic and improving your solution. Try the illustrative logic lab below.",
    "#logic-lab",
    "Try the PDL preview",
  ],
};
export const modules = [
  { key: "frontend", short: "FE", label: "Web Development" },
  { key: "backend", short: "BE", label: "Backend Development" },
  { key: "security", short: "CS", label: "Cyber Security" },
  { key: "cloud", short: "CE", label: "Cloud Engineering" },
  { key: "data", short: "AI", label: "AI & Data Science" },
];
export const navLinks = [
  ["how-it-works", "How It Works"],
  ["features", "Features"],
  ["partners", "Partners"],
  ["team", "Team"],
  ["contact", "Contact"],
];
export const emailDraft = (subject, body) =>
  "mailto:inquiries@techrealm.lk?subject=" +
  encodeURIComponent(subject) +
  "&body=" +
  encodeURIComponent(body);
