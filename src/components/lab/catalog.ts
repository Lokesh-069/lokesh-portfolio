import { cases, github } from "./work.ts";

type Project = {
  name: string;
  structure: string;
  icon: string;
  color: string;
  group: "AI & ML" | "Research" | "Web & games";
  description: string;
  result: string;
  tech: string[];
  github: string;
  live?: string;
  url?: string;
};
function study(slug: string, structure: string, icon: string, color: string): Project {
  const entry = cases.find((c) => c.slug === slug);
  if (!entry) throw new Error("Unknown study " + slug);
  return {
    name: entry.name,
    structure,
    icon,
    color,
    group: slug === "aisome" ? "Research" : "AI & ML",
    description: entry.summary,
    result: slug === "aisome" ? "2nd Bengali · 4th Hindi" : entry.tag,
    tech: entry.stack,
    github: entry.repo,
    live: entry.live,
    url: entry.url,
  };
}

export const projects: Project[] = [
  study("robopulse", "Robotics Lab", "🤖", "var(--accent)"),
  study("aisome", "Research Archive", "📜", "var(--gold)"),
  study("safesignal", "Emergency Research Lab", "🚨", "var(--destructive)"),
  study("chitti", "Voice Workshop", "🎙️", "var(--secondary)"),
  study("pramaanx", "Document Vault", "🪪", "var(--primary)"),
  {
    name: "SafeSignal V2",
    structure: "Weapon Watchtower",
    icon: "🛡️",
    color: "var(--destructive)",
    group: "AI & ML",
    description:
      "During my internship, I combined YOLO11 pose estimation with a separate weapon detector and added a cooldown to limit repeated alerts.",
    result: "Summer internship",
    tech: ["Python", "YOLO11", "OpenCV", "Flask"],
    github: github + "/Safe-SignalV2",
  },
  {
    name: "QR Attendance",
    structure: "Classroom Gate",
    icon: "📲",
    color: "var(--primary)",
    group: "Web & games",
    description:
      "Our classroom check-in app refreshes the QR code every 15 seconds and checks the student’s distance from the class before recording attendance.",
    result: "CodeBridge Lab",
    tech: ["React", "Geolocation", "QR codes"],
    github: "https://github.com/CodeBridge-Lab/qr-attendance",
  },
  {
    name: "DEAD",
    structure: "Edge Observatory",
    icon: "📡",
    color: "var(--secondary)",
    group: "AI & ML",
    description:
      "Distributed Epidemiological Anomaly Detector is a research prototype for exploring changes in aggregate clinic reports on a dashboard.",
    result: "Hack Universe prototype",
    tech: ["Python", "FastAPI", "SQLite"],
    github: "https://github.com/Hack-Universe/DEAD_Disease_early_alert_detection/tree/main/DEAD",
  },
  {
    name: "QueueLess",
    structure: "Smart Checkout Stall",
    icon: "🛒",
    color: "var(--secondary)",
    group: "Web & games",
    description:
      "A mobile checkout prototype lets shoppers scan items as they shop. An Express API manages the shopping session and stores data in MongoDB.",
    result: "Scan and go",
    tech: ["Node.js", "Express", "MongoDB", "JWT"],
    github: github + "/QueueLess-SmartCheckout",
  },
  {
    name: "TypeRocket Kids",
    structure: "Arcade Corner",
    icon: "🚀",
    color: "var(--accent)",
    group: "Web & games",
    description:
      "A browser typing game for kids. Players type falling letters to move their plane or car through a race.",
    result: "Browser game",
    tech: ["JavaScript", "HTML5", "Canvas", "CSS"],
    github: github + "/TypeRocket-Kids",
  },
];

export function skillLinks(skill: string) {
  return projects.filter((p) => p.tech.includes(skill));
}
