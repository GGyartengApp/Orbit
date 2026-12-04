import type { Need } from "../types";

/**
 * Turns free text ("I urgently need a charger, rice and maybe sneakers")
 * into structured needs. This is a rule-based parser so the feature works
 * offline with zero API cost. It sits behind an interface so an LLM-backed
 * parser (Claude/Gemini) can replace it later without touching the optimiser.
 */
export interface NeedParser {
  parse(text: string): Promise<Need[]>;
}

const URGENT = /\b(urgent(ly)?|asap|immediately|right now|today|must|badly|emergency)\b/i;
const NEED = /\b(need|needs|require|out of|ran out|run out)\b/i;
const WANT = /\b(maybe|would like|nice to have|if possible|optional|wish|want|extra)\b/i;
const FILLER =
  /\b(i|im|we|a|an|the|some|my|me|and|also|of|for|to|please|get|buy|really|very|new|pair|pack|urgent(ly)?|asap|immediately|right|now|today|must|badly|emergency|need|needs|require|out|ran|run|maybe|would|like|nice|have|if|possible|optional|wish|want|extra)\b/gi;
const NUM_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };

export class RuleNeedParser implements NeedParser {
  async parse(text: string): Promise<Need[]> {
    // Urgency cues carry over to later clauses until a new cue appears:
    // "urgently need rice, oil and maybe a fan" -> rice:5, oil:5, fan:2
    let carry: Need["urgency"] = 3;
    const out: Need[] = [];
    for (const raw of text.replace(/[’']/g, "").split(/,|;|\n|\band\b|\bplus\b/i)) {
      const clause = raw.trim();
      if (!clause) continue;
      if (URGENT.test(clause)) carry = 5;
      else if (WANT.test(clause)) carry = 2;
      else if (NEED.test(clause)) carry = 4;

      let quantity = 1;
      const m = clause.match(/\b(\d+|one|two|three|four|five|six)\b/i);
      if (m?.[1]) quantity = Number(m[1]) || NUM_WORDS[m[1].toLowerCase()] || 1;

      const label = clause
        .replace(/\b\d+x?\b/g, "")
        .replace(/\b(one|two|three|four|five|six)\b/gi, "")
        .replace(FILLER, " ")
        .replace(/[^\w\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (label) out.push({ label, urgency: carry, quantity: Math.min(quantity, 20) });
    }
    return out;
  }
}
