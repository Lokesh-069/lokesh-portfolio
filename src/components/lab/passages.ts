import { projects } from "./catalog.ts";
import { cases } from "./work.ts";
const sources = [
  ...cases.map((c) => [
    c.name,
    c.url,
    [c.summary, ...c.story.map((v) => v[1])].join("\n"),
    c.stack.join(" "),
  ]),
  ...projects.filter((p) => !p.url).map((p) => [p.name, p.github, p.description, p.tech.join(" ")]),
  [
    "Résumé",
    "#resume",
    "View or download Lokesh’s one-page PDF with his education, AI projects and AiSOME results.",
    "resume cv pdf download",
  ],
  [
    "Internship",
    "#about",
    "During his May 2026 summer internship at UEM Kolkata, Lokesh worked on SafeSignal V2 using YOLO11 pose estimation and object detection.",
    "experience intern",
  ],
  [
    "Research",
    "/research/aisome",
    "The Neural Nexus team placed second in Bengali and fourth in Hindi at AiSOME. The paper on multilingual climate stance detection was selected for publication.",
    "publication paper nlp",
  ],
  [
    "Achievements",
    "#achievements",
    "Lokesh won CodeShield with SafeSignal and reached the TechSprint top 10. His AiSOME team placed second in Bengali and fourth in Hindi.",
    "awards hackathon rank wins",
  ],
  [
    "Contact",
    "#contact",
    "Reach Lokesh by email at lokeshhazraiem28@gmail.com or through LinkedIn.",
    "reach mail hire",
  ],
  [
    "Skills",
    "#skills",
    "Lokesh works with Python, scikit-learn, OpenCV, MediaPipe, React and FastAPI. Explore his skills to see examples.",
    "stack technologies languages",
  ],
  [
    "About",
    "#home",
    "Lokesh Hazra is a third-year Robotics and AI undergraduate at IEM Kolkata. He builds machine learning and computer vision applications.",
    "education college university introduction background",
  ],
  [
    "Projects",
    "#projects",
    "Explore RoboPulse for robot fault diagnosis, CHITTI 2.0 for voice assistants, SafeSignal for computer vision and AiSOME for multilingual research.",
    "portfolio projects work builds",
  ],
];
// Score whole word matches by inverse document frequency. Give exact project names more weight.
const words = (text: string): string[] =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .match(/[a-z0-9]+/g) || [];
const aliases: Record<string, string> = {
  won: "achievements",
  awards: "achievements",
  award: "achievements",
  rank: "placed",
  results: "placed",
  wrong: "mistook",
  errors: "mistook",
  mistakes: "mistook",
  study: "research",
  bangla: "bengali",
  paper: "publication",
  education: "college",
  models: "model",
  internship: "internship",
};
const common = new Set(
  words(
    "what why who how is a an and it do about for lokesh hazra did the me has his was tell he has does work of to with you i are in use used get can",
  ),
);
const index = sources.map(([name, href, body, tags]) => ({
  name,
  href,
  tags: words(tags),
  title: words(name),
  body: words(body),
  sections: body.split("\n"),
}));
export function findPassages(question: string) {
  const query = new Set(
    words(question)
      .filter((w) => !common.has(w))
      .map((w) => aliases[w] || w),
  );
  if (!query.size && /lokesh/i.test(question)) query.add("about");
  const weights = Array.from(query, (w) => ({
    w,
    value: Math.log(1 + index.length / (1 + index.filter((d) => d.body.includes(w)).length)),
  }));
  const points = (terms: string[]) =>
    weights.reduce((acc, t) => acc + (terms.includes(t.w) ? t.value : 0), 0);
  return index
    .map(({ name, href, tags, title, body, sections }) => {
      const best = sections
        .map((excerpt) => ({ excerpt, rank: points(words(excerpt)) }))
        .sort((a, b) => b.rank - a.rank)[0];
      const score = points(title) * 10 + points(tags) * 2 + points(body);
      return { name, href, excerpt: best.excerpt, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}
