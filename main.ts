import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry is a structured recipe of exactly 8 lines, one role per line.
const RECIPE_LINES: string[] = [
  // 1. Title: names the dish.
  "MISO-BUTTER CORN RAMEN",
  // 2. Broth boost: the pack plus seasonings that deepen the soup.
  "BOOST: 1 pack miso noodles, 550ml water, 1 Tbsp miso, 1 tsp soy, 1 tsp sesame oil, 1/2 tsp sugar, 1 garlic clove + 3cm ginger, grated.",
  // 3. Protein and vegetables that turn the pack into a meal.
  "PROTEIN+VEG: 80g ground pork, 80g frozen corn, 60g bean sprouts, 1 spring onion sliced.",
  // 4. Jammy egg, timed precisely.
  "EGG: 1 egg, boiled 6 min 30 sec, peeled, halved.",
  // 5. Finishing toppings for richness, heat and texture.
  "TOPPINGS: 10g butter, 1/2 tsp chili oil, 1/2 tsp sesame seeds, 1 torn nori sheet.",
  // 6. Method: four ordered steps with heat levels and timings.
  "STEPS: 1) Medium-high: fry pork in the sesame oil 3 min till crisp-edged; add garlic, ginger, corn, 30 sec. 2) Add water, boil; noodles and sprouts in, simmer medium 3 min, loosening often. 3) Off heat, stir in packet, miso (never boil it), soy, sugar, 20 sec till glossy. 4) Warm bowl: egg on top, butter melting on it, onion, nori, chili oil, seeds.",
  // 7. Two alternative directions for the same base.
  "VARIATIONS: 1) Spicy: +1 tsp gochujang, no butter. 2) Creamy: swap 150ml water for milk, add a cheese slice.",
  // 8. Tips explaining why the key steps matter.
  "TIPS: 1) Undercook noodles 30 sec; they finish in the broth. 2) Miso off the boil, or its aroma dies. 3) Sprouts late, bowl eaten at once: nothing goes soggy.",
];

const EXPECTED_LINE_COUNT = 8;
const MAX_CODE_POINTS = 1000;

// Count Unicode code points (not UTF-16 units), as the spec measures.
const codePoints = (s: string): number => [...s].length;

// Structure guard: exactly 8 non-empty single lines.
if (RECIPE_LINES.length !== EXPECTED_LINE_COUNT) {
  throw new Error(`expected ${EXPECTED_LINE_COUNT} lines, got ${RECIPE_LINES.length}`);
}
RECIPE_LINES.forEach((line, i) => {
  if (line.trim().length === 0) throw new Error(`line ${i + 1} is empty`);
  if (/[\r\n]/.test(line)) throw new Error(`line ${i + 1} contains a line break`);
});

const entry = RECIPE_LINES.join("\n");
const output = entry + "\n"; // exactly one trailing newline
const entryLength = codePoints(entry);
const outputLength = codePoints(output);

// Spec guards: non-blank, valid UTF-8 encodable, 1..1000 code points (file included).
if (entry.trim().length === 0) throw new Error("entry is empty or whitespace-only");
if (!entry.isWellFormed()) throw new Error("entry contains lone surrogates (not valid UTF-8)");
if (entryLength < 1 || entryLength > MAX_CODE_POINTS) {
  throw new Error(`entry length ${entryLength} outside 1..${MAX_CODE_POINTS}`);
}
if (outputLength > MAX_CODE_POINTS) {
  throw new Error(`file length ${outputLength} exceeds ${MAX_CODE_POINTS}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), output, "utf8");
