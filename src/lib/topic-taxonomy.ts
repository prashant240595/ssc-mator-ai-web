/**
 * Canonical topic names for practice questions (`question_bank.topic_name`).
 *
 * Why this exists: AI-generated daily quizzes used to write whatever topic
 * spelling the model produced ("Spotting Error" / "Error Spotting",
 * "Economy & Railways", "Word Analogy" in English, ...). Practice groups by
 * exact `topic_name`, so every variant became a separate topic card. The bank
 * was consolidated on 2026-12-25; `normalizeTopic()` makes sure newly generated
 * questions land in those same canonical topics.
 */

export const TOPIC_ALIASES: Record<string, Record<string, string>> = {
  "Quantitative Aptitude": {
    "mixture & allegation": "Mixture & Alligation",
    "time & speed": "Time, Speed & Distance",
    "speed, time and distance": "Time, Speed & Distance",
    "speed time and distance": "Time, Speed & Distance",
    "time and speed": "Time, Speed & Distance",
    "profit & loss (dishonest dealer)": "Profit & Loss",
    "profit and loss": "Profit & Loss",
    "geometry (tangents)": "Geometry",
    "geometry (circles)": "Geometry",
    "time and work": "Time & Work",
    "time & work (pipes)": "Pipes and Cisterns",
    "pipes & cisterns": "Pipes and Cisterns",
    "pipe and cistern": "Pipes and Cisterns",
    "hcf and lcm": "LCM & HCF",
    "hcf & lcm": "LCM & HCF",
    "lcm and hcf": "LCM & HCF",
    ages: "Problems on Ages",
    "age problems": "Problems on Ages",
    "percentage & discount": "Percentage",
    discount: "Percentage",
    percentages: "Percentage",
    "average/mixture": "Average",
    "ratio/coins": "Ratio & Proportion",
    "ratio and proportion": "Ratio & Proportion",
    "linear equations": "Algebra",
    "surds and indices": "Algebra",
    "surds & indices": "Algebra",
    arithmetic: "Algebra",
    mathematics: "Algebra",
    "word problems": "Algebra",
    "simple interest": "Simple & Compound Interest",
    "compound interest": "Simple & Compound Interest",
    "simple and compound interest": "Simple & Compound Interest",
    "si & ci": "Simple & Compound Interest",
    "mensuration 2d": "Mensuration",
    "mensuration 3d": "Mensuration",
    "heights & distances": "Trigonometry",
    "height and distance": "Trigonometry",
    "height & distance": "Trigonometry",
    fractions: "Simplification",
  },
  "General Intelligence and Reasoning": {
    "coding decoding": "Coding-Decoding",
    "blood relation": "Blood Relations",
    "word analogy": "Analogy",
    "letter analogy": "Analogy",
    "number analogy": "Analogy",
    "number set": "Analogy",
    "letter classification": "Classification",
    "number classification": "Classification",
    "word classification": "Classification",
    "odd one out": "Classification",
    "letter series": "Series",
    "number series": "Series",
    "figure series": "Series",
    "alphanumeric series": "Series",
    "figure completion": "Series",
    "figure embedded": "Embedded Figures",
    "embedded figure": "Embedded Figures",
    "figure counting": "Counting Figures",
    "paper folding": "Figure Folding",
    "paper folding and cutting": "Figure Folding",
    "arithmetic reasoning": "Arithmetical Reasoning",
    "mathematical puzzles": "Arithmetical Reasoning",
    "ranking and arrangement": "Ranking",
    "word arrangement": "Alphabet Test",
    "missing numbers": "Missing Number",
  },
  "General Awareness": {
    awards: "Awards & Honours",
    "awards and honours": "Awards & Honours",
    "awards & honors": "Awards & Honours",
    "science & tech": "Science & Technology",
    "science and technology": "Science & Technology",
    science: "Science & Technology",
    environment: "Environment & Ecology",
    "ecology and environment": "Environment & Ecology",
    "environment and ecology": "Environment & Ecology",
    economics: "Economy",
    "books and authors": "Books & Authors",
    "books & authors": "Books & Authors",
    "literature and books": "Books & Authors",
    literature: "Books & Authors",
    "culture/festivals": "Festivals",
    schemes: "Government Schemes",
    scheme: "Government Schemes",
    yojana: "Government Schemes",
    yojanas: "Government Schemes",
    "schemes & yojanas": "Government Schemes",
    "current affairs/schemes": "Government Schemes",
    "polity/current affairs": "Polity",
    "current affairs / polity": "Polity",
    "international organizations": "International Affairs",
    agriculture: "Geography",
    "agriculture/geography": "Geography",
  },
  English: {
    "sentence rearrangement": "Para Jumbles",
    synonyms: "Synonyms & Antonyms",
    antonyms: "Synonyms & Antonyms",
    "synonyms and antonyms": "Synonyms & Antonyms",
    "synonym & antonym": "Synonyms & Antonyms",
    "phrase replacement": "Sentence Improvement",
    voice: "Active/Passive Voice",
    "active and passive voice": "Active/Passive Voice",
    "passive voice": "Active/Passive Voice",
    "spotting error": "Spotting Errors",
    "error spotting": "Spotting Errors",
    "spelling error": "Spelling",
    "spelling check": "Spelling",
    "spelling correction": "Spelling",
    spellings: "Spelling",
    "word analogy": "Vocabulary",
    homonyms: "Vocabulary",
    miscellaneous: "Narration",
    "grammar (articles)": "Grammar",
    "grammar (adverbs)": "Grammar",
    articles: "Grammar",
    adverbs: "Grammar",
  },
};

/** Canonical Current Affairs tags (the half-year folder prefix is prepended by persistQuiz). */
const CA_TAGS: Record<string, string> = {
  "national news": "National News",
  "national & international news": "National News",
  "international news": "International News",
  appointment: "Appointments",
  appointments: "Appointments",
  scheme: "Government Schemes",
  schemes: "Government Schemes",
  "government scheme": "Government Schemes",
  "government schemes": "Government Schemes",
  economy: "Economy",
  "economy & railways": "Economy",
  "economy & defence": "Economy",
  defence: "Defence",
  defense: "Defence",
  "science & tech": "Science & Tech",
  "science and technology": "Science & Tech",
  "science & technology": "Science & Tech",
  "state news": "State News",
  obituary: "Obituaries",
  obituaries: "Obituaries",
  awards: "Awards",
  "awards & honours": "Awards",
  "awards and honours": "Awards",
  sports: "Sports",
  "important days": "Important Days",
  "reports & indices": "Reports & Indices",
  reports: "Reports & Indices",
  summits: "Summits",
  "international affairs": "International Affairs",
  environment: "Environment",
  "environment & ecology": "Environment",
  politics: "Polity",
};

function canonicalTopicsFor(subject: string): string[] {
  const aliases = TOPIC_ALIASES[subject] ?? {};
  const own = {
    "Quantitative Aptitude": [
      "Geometry", "Data Interpretation", "Algebra", "Trigonometry", "Profit & Loss", "Simplification",
      "Ratio & Proportion", "Time & Work", "Time, Speed & Distance", "Percentage", "Average",
      "Mensuration", "Partnership", "Mixture & Alligation", "Number System", "Simple & Compound Interest",
      "LCM & HCF", "Pipes and Cisterns", "Coordinate Geometry", "Problems on Ages", "Probability",
    ],
    "General Intelligence and Reasoning": [
      "Mathematical Operations", "Coding-Decoding", "Classification", "Series", "Blood Relations", "Analogy",
      "Syllogism", "Mirror Image", "Dice", "Visual Reasoning", "Embedded Figures", "Alphabet Test",
      "Logical Arrangement", "Venn Diagram", "Dictionary Order", "Counting Figures", "Figure Folding",
      "Arithmetical Reasoning", "Missing Number", "Seating Arrangement", "Word Formation",
      "Statement & Conclusion", "Ranking", "Statement & Assumption", "Address Matching",
      "Cause and Effect", "Inequalities", "Calendar",
    ],
    "General Awareness": [
      "History", "Geography", "Polity", "Art and Culture", "Economy", "Sports", "Current Affairs", "Biology",
      "Physics", "Chemistry", "Awards & Honours", "Science & Technology", "Environment & Ecology",
      "Books & Authors", "Festivals", "Government Schemes", "Important Days", "Static GK", "International Affairs",
    ],
    English: [
      "Reading Comprehension", "Cloze Test", "Fill in the Blanks", "Para Jumbles", "Synonyms & Antonyms",
      "Sentence Improvement", "One Word Substitution", "Active/Passive Voice", "Idioms & Phrases",
      "Spotting Errors", "Spelling", "Narration", "Vocabulary", "Grammar",
    ],
    "Current Affairs": Object.values(CA_TAGS).filter((v, i, a) => a.indexOf(v) === i),
  } as Record<string, string[]>;
  return [...new Set([...(own[subject] ?? []), ...Object.values(aliases)])];
}

const CANONICAL: Record<string, Map<string, string>> = {};
for (const subject of ["Quantitative Aptitude", "General Intelligence and Reasoning", "General Awareness", "English", "Current Affairs"]) {
  const map = new Map<string, string>();
  for (const topic of canonicalTopicsFor(subject)) map.set(topic.toLowerCase(), topic);
  for (const [alias, canonical] of Object.entries(TOPIC_ALIASES[subject] ?? {})) map.set(alias, canonical);
  CANONICAL[subject] = map;
}
const CA_MAP = new Map<string, string>(Object.entries(CA_TAGS));

/** Normalize an AI-provided topic so it joins the existing canonical topic list. */
export function normalizeTopic(subject: string, rawTopic: string | null | undefined): string {
  let topic = String(rawTopic ?? "").replace(/\s+/g, " ").trim();
  if (!topic) return "General";

  if (subject === "English Comprehension") subject = "English";

  if (subject === "Current Affairs") {
    // If a folder prefix slipped in ("Jul–Dec 2026 > Economy"), keep only the tag.
    const gt = topic.lastIndexOf(">");
    if (gt >= 0) topic = topic.slice(gt + 1).trim();
    const key = topic.toLowerCase();
    if (CA_MAP.has(key)) return CA_MAP.get(key)!;
    // Compound tags ("Economy & Railways") join the primary tag.
    const primary = topic.split(/\s*(?:&|\/)\s*/)[0]!.trim();
    return CA_MAP.get(primary.toLowerCase()) ?? primary;
  }

  const lookup = CANONICAL[subject];
  if (!lookup) return topic;
  return lookup.get(topic.toLowerCase()) ?? lookup.get(topic.toLowerCase().replace(/[.!]+$/g, "")) ?? topic;
}
