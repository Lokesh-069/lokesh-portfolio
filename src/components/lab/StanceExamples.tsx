import { useState } from "react";

const examples = [
  {
    lang: "bn",
    name: "Bengali",
    text: "এত দূষণ আর সহ্য হয় না। এখনই কার্বন নিঃসরণ কমানো দরকার।",
    translation: "I can’t stand this pollution. We need to cut carbon emissions now.",
    label: "FAVOR",
    reason: "The writer sounds frustrated but supports cutting emissions.",
  },
  {
    lang: "hi",
    name: "Hindi",
    text: "मैं कार्बन उत्सर्जन पर नई पाबंदियों के खिलाफ हूँ।",
    translation: "I oppose new restrictions on carbon emissions.",
    label: "AGAINST",
    reason: "The writer explicitly opposes the proposed restrictions.",
  },
  {
    lang: "en",
    name: "English",
    text: "The climate policy meeting starts at 10 tomorrow.",
    translation: "",
    label: "NONE",
    reason: "The writer gives a meeting time without taking a position.",
  },
];

export function StanceExamples() {
  const [example, choose] = useState(examples[0]);
  return (
    <div className="trace" role="group" aria-label="Illustrative stance examples">
      <div className="text-accent">Try a stance example</div>
      <div className="axes">
        {examples.map((e) => (
          <button key={e.lang} aria-pressed={e.lang === example.lang} onClick={() => choose(e)}>
            {e.name}
          </button>
        ))}
      </div>
      <div aria-live="polite" key={example.lang} className="lv-reveal">
        <blockquote
          className="border-l-4 pl-3 border-primary mb-3 font-sans text-base leading-relaxed"
          lang={example.lang}
        >
          {example.text}
        </blockquote>
        {example.translation && <div className="mb-2">{example.translation}</div>}
        <div>
          <strong className="text-accent">{example.label}</strong> · {example.reason}
        </div>
      </div>
      <small className="block mt-3 text-muted-foreground">
        Handwritten examples with illustrative labels. No model runs here.
      </small>
    </div>
  );
}
