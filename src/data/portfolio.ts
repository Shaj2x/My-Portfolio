/** Portfolio content shared by the portfolio page and the console in the 3D room. */
import { AudioLines, Bot, Crown, Globe, Palette, PhoneCall, Users, Vote, Workflow, type LucideIcon } from "lucide-react";

export interface TimelineItem {
  title: string;
  org: string;
  date: string;
  description: string;
  type: "work" | "education";
}

export const education: TimelineItem[] = [
  {
    title: "BESc + Ivey HBA",
    org: "Western University",
    date: "2025 – 2029 (Expected)",
    description: "Dual degree in Electrical Engineering and Ivey Honors Business Administration.",
    type: "education",
  },
  {
    title: "High School Diploma",
    org: "Chinguacousy Secondary School",
    date: "2021 – 2025",
    description: "Graduated with a full 4-year average of 96.3%.",
    type: "education",
  },
];

export const experience: TimelineItem[] = [
  {
    title: "Manufacturing Engineering Intern",
    org: "Visual Elements Manufacturing · Woodbridge, ON",
    date: "Apr 2026 – Aug 2026",
    description: "Built a Python CAD-to-CNC pipeline on the SolidWorks API that turned models into woodWOP programs and sent jobs to HOMAG CNCs over the network, improving workflow efficiency by 35%. Pulled CNC status, run-time and error data from machine sensors and PLC controls into Excel VBA dashboards, cutting production errors by 85%. Modeled millwork fixtures for Lululemon, UGG and Nordstrom and automated drawing exports and revision control with Python.",
    type: "work",
  },
  {
    title: "Software Engineering Intern",
    org: "GreenVeil Packaging · Ottawa, ON",
    date: "Feb 2026 – Apr 2026",
    description: "Built a Python data pipeline that pulled pricing data from 5+ sources through REST APIs and cleaned thousands of records, cutting manual collection by over 80%. Automated the ETL flow into multi-sheet Excel workbooks with monthly aggregations, so years of pricing data reported the same way every time.",
    type: "work",
  },
  {
    title: "Software Developer Intern",
    org: "ThinkThamizh · Toronto, ON",
    date: "Dec 2025 – Feb 2026",
    description: "Shipped React features for the event signup flow that made it easier and more accessible to use, lifting completed signups by 10%+. Built 10+ pages and interactive JavaScript components on the organization's Shopify site, and set up AI-assisted content workflows that cut time to publish by over 60%.",
    type: "work",
  },
  {
    title: "Private Tutor (Owner)",
    org: "Self Employed",
    date: "Aug 2025 – Present",
    description: "Providing one-on-one tutoring (in-person and remotely) to middle and high school students to improve academic performance through personalized lesson plans.",
    type: "work",
  },
  {
    title: "Deputy Returning Officer",
    org: "Elections Canada, Brampton",
    date: "April 2025",
    description: "Managed polling station operations, verified voter eligibility, and ensured compliance with federal election procedures.",
    type: "work",
  },
  {
    title: "Grad Trip Lead Volunteer",
    org: "GradCity",
    date: "Sep 2024 – Mar 2025",
    description: "Promoted and increased awareness for high school Grad trip through advertisements on social media posts and word of mouth.",
    type: "work",
  },
  {
    title: "Carabram Lead Volunteer",
    org: "Brampton Tamil Association",
    date: "July 2024",
    description: "Set up Carabram event, led and assisted groups/assigned roles, promoted merchandise, sold tickets, and handled social service.",
    type: "work",
  },
  {
    title: "Co-Owner",
    org: "LoveYouReally Apparel",
    date: "Aug 2023 – Aug 2025",
    description: "Co-founded a streetwear brand; managed product design, customer engagement, and order fulfillment. Grew to 10K followers by age 15.",
    type: "work",
  },
  {
    title: "Program Assistant",
    org: "Brampton Library",
    date: "Jun 2023 – Apr 2024",
    description: "Helped to direct programs, worked with children, presented and coordinated events like book fairs.",
    type: "work",
  },
];

export const roles = [
  {
    icon: Crown,
    title: "Student Activity Council President",
    org: "Chinguacousy Secondary School",
    description: "Led school-wide initiatives and coordinated the executive team to deliver events and represent the student body.",
  },
  {
    icon: Users,
    title: "Tamil Student Association President",
    org: "Chinguacousy Secondary School",
    description: "Organized cultural events and represented the student body, building a community celebrating Tamil heritage.",
  },
  {
    icon: Vote,
    title: "Lead Election Canvasser",
    org: "Cynthia Sri Pragash Campaign",
    description: "Led canvassing teams and community outreach, coordinating voter engagement strategies during the election campaign.",
  },
];

export const skillCategories = [
  {
    title: "Languages",
    skills: ["TypeScript", "JavaScript", "Python", "Go", "Rust", "C", "C++", "Java", "MATLAB", "VBA"],
  },
  {
    title: "Frameworks & Infrastructure",
    skills: ["React", "Next.js", "FastAPI", "PyTorch", "Docker", "PostgreSQL", "Redis", "Kafka", "TimescaleDB", "Supabase", "Git"],
  },
  {
    title: "Hardware & Manufacturing",
    skills: ["ESP32", "Sensors", "PLCs", "MQTT", "CNC (HOMAG)", "woodWOP", "SolidWorks", "OnShape"],
  },
  {
    title: "Beyond Code",
    skills: ["English (Fluent)", "Tamil (Fluent)", "French (Limited)", "Photoshop", "After Effects", "FL Studio", "Leadership"],
  },
];

export interface Service {
  icon: LucideIcon;
  title: string;
  description: string;
  /** the main things in this service, shown as tags */
  tags: string[];
}

/** The line that introduces what I build, here and on the services page */
export const servicesIntro =
  "Six things I build for small businesses. Each one is set up around how you already work, tested with you, and handed over running.";

/** What I build: the six services, in the room (the desk chair), the quick view and the services page */
export const services: Service[] = [
  {
    icon: PhoneCall,
    title: "AI Receptionist Systems",
    description: "Picks up when you can't: books the appointment, answers the questions you get every day, and passes anything urgent straight to you.",
    tags: ["Answers calls", "Books appointments", "Answers FAQs", "Forwards urgent calls"],
  },
  {
    icon: Workflow,
    title: "End-to-End Automation",
    description: "Takes the repetitive admin off your plate: new leads logged, follow-up emails sent on time, and your CRM kept up to date without you touching it.",
    tags: ["Lead capture", "Email follow-ups", "CRM updates", "Data processing"],
  },
  {
    icon: Globe,
    title: "Full Website Development",
    description: "A fast site that says what you do in one look and gets people to book or buy, from a single page to a full store or dashboard.",
    tags: ["Landing pages", "E-commerce stores", "Dashboards", "SaaS platforms"],
  },
  {
    icon: Palette,
    title: "Brand Identity & Logo Design",
    description: "A logo, colours and type that belong together, with a short guide so your signs, posts and invoices all look like the same business.",
    tags: ["Logos", "Color systems", "Typography", "Brand guidelines"],
  },
  {
    icon: AudioLines,
    title: "AI Voice Agents",
    description: "A phone agent that makes and takes calls for you: it qualifies new leads, books meetings into your calendar and handles routine support.",
    tags: ["Inbound and outbound calls", "Qualifying leads", "Scheduling meetings", "Customer support"],
  },
  {
    icon: Bot,
    title: "Custom AI Solutions",
    description: "For anything else AI should be doing in your business: a chatbot that knows your services, a tool that reads your documents, or a recommender for your shop.",
    tags: ["Chatbots", "Content generators", "Data analyzers", "Recommendation engines"],
  },
];

/** 1-on-1 tutoring and mentorship, through ABA Tutoring (its site: abatutoring.com) */
export const training = {
  name: "ABA Tutoring",
  site: "https://www.abatutoring.com",
  phone: "(437) 422-3308",
  tel: "+14374223308",
  intro: "I run a small crew of tutors covering K-12, in person or online. You'll be matched with whoever specializes in what you need, and your first session is free.",
  story: "I started ABA Tutoring to make school a lot less stressful, and now I run it alongside a small team of tutors who each specialize in different subjects. A specialist for every subject, so support actually feels personal.",
  steps: [
    { title: "Tell me what you need", desc: "The subject, the grade and what's been hard. I'll match you with the right tutor on my team." },
    { title: "Try a free first session", desc: "Zero commitment, so you can see if it's the right fit." },
    { title: "Keep going, your way", desc: "In person or online, evenings and weekends, at a pace that works for you." },
  ],
  subjects: [
    { name: "Math", desc: "Algebra to calculus" },
    { name: "Science", desc: "Physics, chemistry, biology" },
    { name: "Coding", desc: "Java, Python, C++, JavaScript" },
    { name: "English", desc: "Essays and comprehension" },
    { name: "Social Studies", desc: "History and geography" },
    { name: "Languages", desc: "Thamizh, Gujarati, Hindi and Punjabi" },
    { name: "Homework Help", desc: "All grades, all subjects" },
    { name: "Study Skills", desc: "Focus and test prep" },
  ],
  why: [
    { title: "Relatable tutors", desc: "A mix of high school and university students who remember what school feels like right now." },
    { title: "Subject specialists", desc: "Each tutor focuses on their strongest subjects, so you get an expert, not a generalist." },
    { title: "Multilingual support", desc: "Sessions in Thamizh, Gujarati, Hindi and Punjabi, in the language you're most comfortable with." },
    { title: "In person or online", desc: "Sessions on your schedule, in whatever format works best." },
    { title: "Flexible hours", desc: "Evenings and weekends: we'll find a time that fits." },
    { title: "Judgement-free", desc: "Everyone learns differently. Just steady support, no pressure." },
    { title: "Beyond grades", desc: "Study habits, confidence and time management too." },
  ],
};

export const GITHUB_USERNAME = "Shaj2x";

/** repos that stay off the site even though GitHub lists them publicly (private projects) */
export const hiddenRepos = ["GTA6MM"];

/** whether a repo from GitHub's list belongs on the site: not the profile repo, its Pages site, or a hidden one */
export const showRepo = (name: string) => {
  const n = name.toLowerCase();
  return n !== GITHUB_USERNAME.toLowerCase() && n !== `${GITHUB_USERNAME.toLowerCase()}.github.io` && !hiddenRepos.some((h) => h.toLowerCase() === n);
};

export const demoLinks: Record<string, string> = {
  "Raptors-Slot-Machine": "https://shaj2x.github.io/Raptors-Slot-Machine/",
  "Raptors-BlackJack": "https://shaj2x.github.io/Raptors-BlackJack/",
  "StatStack": "https://shaj2x.github.io/StatStack/",
  "Mercatus": "https://shaj2x.github.io/Mercatus/",
  "Anthropogenic-Sound-Device-Simulator---ES1050-Project": "https://shaj2x.github.io/Anthropogenic-Sound-Device-Simulator---ES1050-Project/",
  "schematica-circuits": "https://shaj2x.github.io/schematica-circuits/",
  "digitaldash": "https://www.digitaldashdaily.com",
  "My-Portfolio": "https://shajithsasikumar.com",
};

/** screenshots of the live demos, shown on the monitor in the room (public/projects) */
export const projectPreviews: Record<string, string> = {
  "Raptors-Slot-Machine": "/projects/Raptors-Slot-Machine.jpg",
  "Raptors-BlackJack": "/projects/Raptors-BlackJack.jpg",
  "StatStack": "/projects/StatStack.jpg",
  "Mercatus": "/projects/Mercatus.jpg",
  "Anthropogenic-Sound-Device-Simulator---ES1050-Project": "/projects/Anthropogenic-Sound-Device-Simulator---ES1050-Project.jpg",
  "digitaldash": "/projects/digitaldash.jpg",
  devassist: "/projects/devassist.jpg",
};

/** what the laptop on the desk has open: the newest version of the project I'm working on most */
export const laptopScreen = projectPreviews.digitaldash;

/**
 * Short screen recordings of each project in use, made by running the real thing locally and
 * scripting a walkthrough. `poster` is a still from the clip; `note` says how it was recorded where
 * that matters.
 */
export interface DemoVideo {
  /** the clip as WebM (VP9) and as MP4 (H.264), so every browser can play one */
  webm: string;
  mp4: string;
  poster: string;
  note?: string;
}
const demo = (name: string, note?: string): DemoVideo => ({
  webm: `/projects/demos/${name}.webm`,
  mp4: `/projects/demos/${name}.mp4`,
  poster: `/projects/demos/${name}.jpg`,
  note,
});
/** the one of a demo's files this browser can play */
export const playableSrc = (v: DemoVideo) => (document.createElement("video").canPlayType("video/webm; codecs=vp9") ? v.webm : v.mp4);
export const demoVideos: Record<string, DemoVideo> = {
  "schematica-circuits": demo("schematica-circuits", "The browser build: drawing, the WebAssembly solver and live plots."),
  devassist: demo("devassist", "The full stack running in Docker, with the built-in mock LLM standing in for Claude or GPT."),
  "Marq-Living-Platform": demo("Marq-Living-Platform", "The real app on a local copy of the backend, with the building simulator standing in for the hardware."),
  digitaldash: demo("digitaldash"),
  Mercatus: demo("Mercatus"),
  StatStack: demo("StatStack", "Player photos come from the NBA's servers and didn't load while recording."),
  "Anthropogenic-Sound-Device-Simulator---ES1050-Project": demo("Anthropogenic-Sound-Device-Simulator---ES1050-Project", "Fed simulated street noise in place of a live microphone."),
  "Raptors-Slot-Machine": demo("Raptors-Slot-Machine"),
  "Raptors-BlackJack": demo("Raptors-BlackJack"),
};

export const inProgressRepos = ["KanTV", "MarkWise", "HarmonAI", "schematica-circuits", "devassist"];

/** how a repo is titled on its card, where the repo name doesn't read well */
export const displayNames: Record<string, string> = {
  "schematica-circuits": "Schematica",
  "digitaldash": "Digital Dash",
  "devassist": "DevAssist",
  "Marq-Living-Platform": "Marq Living",
  "My-Portfolio": "This portfolio",
  "Anthropogenic-Sound-Device-Simulator---ES1050-Project": "ES1050 Sound Device Simulator",
};

export const customDescriptions: Record<string, string> = {
  KanTV:
    "Makes an Android TV or Google TV yours: removes the ads and preinstalled junk, swaps the home screen for a clean launcher, designs its look with AI from a plain-English description, and controls it all from your phone.",
  "Mercatus": "A strategy game that teaches stocks, crypto, and market timing through simulated trading decisions.",
  "schematica-circuits":
    "Turns a photo of a circuit schematic, hand-drawn or from a textbook, into an interactive simulation: a Rust solver compiled to WebAssembly with live plots, and an AI assistant that explains the solution step by step.",
  "devassist":
    "A multi-agent AI platform that takes a plain-English change request for a GitHub repo, plans it, writes the code and tests, and validates every patch in a locked-down Docker sandbox before a human approves it into a pull request.",
  "Marq-Living-Platform":
    "A resident app and building-operations platform for The Marq in London, Ontario: live shuttle tracking, amenity booking, laundry availability and front desk requests, with MQTT-connected sensors that automate lights, HVAC and EV charging.",
  "digitaldash":
    "A study dashboard for students that you can style exactly your way: focus timers with study music, tasks with project folders, courses and grades, a calendar, a gym log and net worth tracker, study rooms with friends, and themes made from a plain-English description.",
  "My-Portfolio": "This site: a 3D recreation of my dorm room in three.js, where clicking things around the room opens my portfolio.",
  "StatStack": "NBA Higher or Lower against a six-second shot clock, across real season data, plus a Daily Challenge, Who Am I?, card packs to open and collect, and leaderboards.",
  "Raptors-Slot-Machine": "A Toronto Raptors slot machine with paylines, bets and a running balance.",
  "Raptors-BlackJack": "Blackjack at a Raptors table, dealt by Scottie Barnes, with chips, bets and a win/loss record.",
  "Anthropogenic-Sound-Device-Simulator---ES1050-Project":
    "A coded simulation that captures anthropogenic sound inputs, timestamps them and logs them to a virtual microSD system, modelling how our device monitors environmental noise for ES1050 at Western.",
  "HarmonAI": "A music quiz web app with advanced lyric analyzers to help track down songs you can't find.",
};

/** the projects shown first, in this order, on the quick view */
export const featuredProjects = [
  "schematica-circuits",
  "devassist",
  "Marq-Living-Platform",
  "digitaldash",
  "Mercatus",
  "StatStack",
  "Anthropogenic-Sound-Device-Simulator---ES1050-Project",
  "Raptors-Slot-Machine",
  "Raptors-BlackJack",
  "HarmonAI",
];

export const profile = {
  name: "Shajith Sasikumar",
  tagline: "Electrical Engineering + Ivey HBA @ Western University. AI builder, entrepreneur, and full-stack developer.",
  email: "shajithskumar@gmail.com",
  github: "https://github.com/Shaj2x",
  linkedin: "https://www.linkedin.com/in/shajith-sasikumar-5080a5344/",
  /** a PDF of the resume, if there is one to download; leave empty to show only the on-screen resume */
  resumePdf: "/Shajith_Sasikumar_Resume.pdf",
  /**
   * the Formspree form the services page's contact card posts to (the part after formspree.io/f/).
   * It's public by design. Leave it empty and the card opens the email in Gmail instead.
   */
  formspreeId: "",
  /**
   * A photo of me for the services page (put the file in public/, e.g. "/me.jpg"). Square works best.
   * Left empty, the profile card shows an "SS" monogram instead.
   */
  photo: "",
  /**
   * The About me lines on the services page, beside the photo. A placeholder for now: replace it with
   * your own words.
   */
  servicesAbout: "I'm studying Electrical Engineering at Western alongside an Ivey HBA, and I build AI tools and websites for businesses.",
};

/** the whiteboard in the room: what I'm building right now. Keep it to three or four short lines. */
export const nowBuilding = ["Dev Assist", "Schematica", "Digital Dash"];

/**
 * A booking link (Cal.com or Calendly) for the wall calendar in the room. Left empty, the calendar
 * opens the Contact section instead.
 */
export const bookingUrl = "";

/** the About Me paragraphs; `strong` runs are emphasised */
export const aboutParagraphs: { text: string; strong?: boolean }[][] = [
  [
    { text: "I'm an " },
    { text: "Electrical Engineering", strong: true },
    { text: " student at Western University, working toward a dual degree with an " },
    { text: "Ivey HBA", strong: true },
    { text: ". I picked it because I never wanted to choose between building things and understanding the business behind them. I'm happiest when a problem needs a little of both." },
  ],
  [
    { text: "At 15, I co-founded a streetwear brand, and watching it grow to " },
    { text: "10K+ followers", strong: true },
    { text: " across all platforms taught me more about how to market and do business than any class could teach. In high school, I was Student Activity Council President at Chinguacousy S.S. and president of the Tamil Student Association, where we put on all kinds of events I'm still proud of. I also worked federal elections as a Deputy Returning Officer, which is the role that taught me how to work under pressure." },
  ],
  [
    { text: "These days I build AI tools and websites for businesses, from AI receptionists that pick up every call to full sites and brand identities. My goal is simple: make the tech feel easy, so owners can get back to the work they actually love." },
  ],
];
