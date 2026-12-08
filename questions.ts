// All valuation math and the simulated feedback rules live here.
// Money is in millions of dollars unless stated otherwise.

export type ConceptId = "post" | "pre" | "ownership" | "dilution" | "shares" | "rounds" | "interpret";

export const CONCEPTS: Record<ConceptId, { name: string; rule: string; explain: string; example: string }> = {
  post: {
    name: "Post-money valuation",
    rule: "Post-money = Pre-money + Investment",
    explain: "Pre-money is what the company is worth just before the new cash arrives. Post-money is that value plus the new cash.",
    example: "$8M pre-money + $2M invested = $10M post-money.",
  },
  pre: {
    name: "Pre-money from deal terms",
    rule: "Post-money = Investment ÷ Investor %   then   Pre-money = Post-money − Investment",
    explain: "A term such as \"$2M for 20%\" already fixes the valuation. Work out post-money first, then take the new cash out.",
    example: "$2M for 20% means post-money = 2 ÷ 0.20 = $10M, so pre-money = $8M.",
  },
  ownership: {
    name: "Investor ownership",
    rule: "Investor % = Investment ÷ Post-money",
    explain: "The investor's cash is part of the company after the deal, so divide by post-money, not pre-money.",
    example: "$2M into an $8M pre-money company buys 2 ÷ 10 = 20%.",
  },
  dilution: {
    name: "Founder dilution",
    rule: "New founder % = Old founder % × (Pre-money ÷ Post-money)",
    explain: "Everyone who held shares before the round is scaled down by the same factor. Dilution multiplies; you do not subtract the investor's percentage points.",
    example: "A founder with 60% in an $8M pre / $10M post round ends with 60% × 0.8 = 48%.",
  },
  shares: {
    name: "Price per share and new shares",
    rule: "Price = Pre-money ÷ Existing shares   then   New shares = Investment ÷ Price",
    explain: "New investors buy newly issued shares at a price set by the pre-money value.",
    example: "$8M pre-money ÷ 4M shares = $2.00. A $2M investment buys 1M new shares.",
  },
  rounds: {
    name: "Dilution over two rounds",
    rule: "Final % = Start % × (1 − Round A investor %) × (1 − Round B investor %)",
    explain: "Each round scales the stake that was left after the round before it.",
    example: "80% × (1 − 0.25) × (1 − 0.20) = 48%.",
  },
  interpret: {
    name: "Interpreting the result",
    rule: "Paper value of a stake = Ownership % × Post-money",
    explain: "A smaller percentage of a more valuable company can be worth more. A round priced below the last post-money (a down round) lowers the paper value of existing stakes.",
    example: "48% of $10M = $4.8M on paper. It is not cash, and it ignores preference terms.",
  },
};

export type Unit = "$M" | "%" | "$" | "shares" | "choice";

export interface Question {
  concept: ConceptId;
  prompt: string;
  unit: Unit;
  answer: number; // for choice questions: index of the right option
  options?: string[];
  steps: string[];
  // Wrong values a student would get from a specific, common mistake.
  traps: { value: number; tip: string }[];
}

const round = (n: number, d = 4) => Math.round(n * 10 ** d) / 10 ** d;
const pick = <T,>(xs: T[], r: () => number) => xs[Math.floor(r() * xs.length)];
const money = (m: number) => `$${round(m, 2)}M`;
const pct = (p: number) => `${round(p, 2)}%`;

export function postMoney(pre: number, inv: number) { return pre + inv; }
export function investorPct(pre: number, inv: number) { return (inv / postMoney(pre, inv)) * 100; }
export function dilutedPct(oldPct: number, pre: number, inv: number) { return oldPct * (pre / postMoney(pre, inv)); }

// [pre, investment] pairs chosen so the answers come out clean.
const DEALS: [number, number][] = [[8, 2], [6, 2], [9, 3], [12, 3], [15, 5], [16, 4], [4, 1], [20, 5], [18, 6], [30, 10], [9, 1], [7, 3], [6, 4], [17, 3]];

export function makeQuestion(concept: ConceptId, r: () => number = Math.random): Question {
  const [pre, inv] = pick(DEALS, r);
  const post = postMoney(pre, inv);
  const share = investorPct(pre, inv);

  switch (concept) {
    case "post":
      return {
        concept, unit: "$M", answer: post,
        prompt: `A startup raises ${money(inv)} at a ${money(pre)} pre-money valuation. What is the post-money valuation?`,
        steps: [`Post-money = pre-money + investment`, `= ${money(pre)} + ${money(inv)} = ${money(post)}`],
        traps: [
          { value: pre - inv, tip: "You subtracted the investment. New cash adds to the company's value, so add it." },
          { value: pre, tip: "That is the pre-money value. Post-money also includes the new cash." },
        ],
      };
    case "pre": {
      const p = round(share);
      return {
        concept, unit: "$M", answer: pre,
        prompt: `An investor offers ${money(inv)} for ${pct(p)} of the company. What pre-money valuation does this imply?`,
        steps: [`Post-money = investment ÷ investor % = ${money(inv)} ÷ ${pct(p)} = ${money(post)}`, `Pre-money = post-money − investment = ${money(post)} − ${money(inv)} = ${money(pre)}`],
        traps: [{ value: post, tip: "That is the post-money value. Subtract the investment to get pre-money." }],
      };
    }
    case "ownership":
      return {
        concept, unit: "%", answer: share,
        prompt: `An investor puts ${money(inv)} into a company with a ${money(pre)} pre-money valuation. What percentage does the investor own after the round?`,
        steps: [`Post-money = ${money(pre)} + ${money(inv)} = ${money(post)}`, `Investor % = ${money(inv)} ÷ ${money(post)} = ${pct(share)}`],
        traps: [
          { value: (inv / pre) * 100, tip: "You divided by pre-money. Divide the investment by post-money, because the new cash is part of the company after the deal." },
          { value: 100 - share, tip: "That is what the existing holders keep. The question asks for the investor's share." },
        ],
      };
    case "dilution": {
      const old = pick([80, 70, 60, 50, 40], r);
      const next = dilutedPct(old, pre, inv);
      return {
        concept, unit: "%", answer: next,
        prompt: `A founder owns ${old}%. The company raises ${money(inv)} at a ${money(pre)} pre-money valuation. What does the founder own after the round?`,
        steps: [`Post-money = ${money(pre)} + ${money(inv)} = ${money(post)}`, `Founder keeps pre ÷ post = ${round(pre / post, 3)} of the old stake`, `${old}% × ${money(pre)} ÷ ${money(post)} = ${pct(next)}`],
        traps: [
          { value: old - share, tip: "You subtracted the investor's percentage points. Dilution is multiplicative: multiply the old stake by pre ÷ post." },
          { value: old - next, tip: "That is how many percentage points the founder lost. The question asks what the founder still owns." },
          { value: old * (share / 100), tip: "You multiplied by the investor's share. Multiply by the share that existing holders keep (pre ÷ post)." },
          { value: old, tip: "Ownership does not stay the same. New shares are issued, so the old stake shrinks." },
        ],
      };
    }
    case "shares": {
      const price = pick([0.5, 1, 2, 4], r); // chosen first so share counts come out whole
      const existing = pre / price; // millions of shares
      const fresh = (inv / price) * 1e6;
      const askPrice = r() < 0.5;
      return askPrice
        ? {
            concept, unit: "$", answer: price,
            prompt: `A company with ${existing}M shares outstanding raises ${money(inv)} at a ${money(pre)} pre-money valuation. What is the price per new share, in dollars?`,
            steps: [`Price = pre-money ÷ existing shares`, `= ${money(pre)} ÷ ${existing}M shares = $${round(price)}`],
            traps: [{ value: post / existing, tip: "You used post-money with the old share count. Pair pre-money with existing shares." }],
          }
        : {
            concept, unit: "shares", answer: fresh,
            prompt: `A company with ${existing}M shares outstanding raises ${money(inv)} at a ${money(pre)} pre-money valuation. How many new shares are issued?`,
            steps: [`Price = ${money(pre)} ÷ ${existing}M = $${round(price)}`, `New shares = ${money(inv)} ÷ $${round(price)} = ${Math.round(fresh).toLocaleString("en-US")}`],
            traps: [
              { value: (inv / (post / existing)) * 1e6, tip: "You priced the shares using post-money. Price = pre-money ÷ existing shares." },
              { value: existing * 1e6 + fresh, tip: "That is the total share count after the round. The question asks for new shares only." },
            ],
          };
    }
    case "rounds": {
      const start = pick([100, 80, 60], r);
      const a = pick([20, 25], r);
      const b = pick([10, 20, 30], r);
      const end = start * (1 - a / 100) * (1 - b / 100);
      return {
        concept, unit: "%", answer: end,
        prompt: `A founder owns ${start}%. Series A investors buy ${a}% of the company. Later, Series B investors buy ${b}%. What does the founder own after both rounds?`,
        steps: [`After A: ${start}% × (1 − ${a}%) = ${pct(start * (1 - a / 100))}`, `After B: ${pct(start * (1 - a / 100))} × (1 − ${b}%) = ${pct(end)}`],
        traps: [
          { value: start - a - b, tip: "You subtracted both investor percentages. Apply each round as a multiplier on what was left." },
          { value: start * (1 - a / 100), tip: "That is the stake after Series A only. Apply Series B too." },
        ],
      };
    }
    case "interpret": {
      if (r() < 0.5) {
        const old = pick([80, 60, 50], r);
        const up = r() < 0.5;
        const lastPost = up ? pre * 0.5 : pre * 2;
        const before = (old / 100) * lastPost;
        const next = dilutedPct(old, pre, inv);
        const after = (next / 100) * post;
        const answer = up ? 1 : 0;
        const tips = [
          "Compare ownership × post-money before and after. A lower percentage can still be worth more.",
          "Compare ownership × post-money before and after. This round is priced too low for the stake to gain value.",
          "Issuing new shares always reduces the percentage of existing holders who do not buy more.",
        ];
        return {
          concept, unit: "choice", answer,
          prompt: `A founder owned ${old}% when the company's last post-money was ${money(lastPost)}. It now raises ${money(inv)} at ${money(pre)} pre-money. What happens to the founder?`,
          options: ["Percentage falls and paper value falls", "Percentage falls but paper value rises", "Percentage and paper value stay the same"],
          steps: [`Ownership goes from ${old}% to ${pct(next)}`, `Paper value goes from ${money(before)} to ${money(after)}`],
          traps: [0, 1, 2].filter((i) => i !== answer).map((i) => ({ value: i, tip: tips[i] })),
        };
      }
      const answer = pick([0, 1, 2], r); // down, up, flat
      const lastPost = [pre * 2, pre * 0.5, pre][answer];
      const names = ["down", "up", "flat"];
      return {
        concept, unit: "choice", answer,
        prompt: `The last round set a ${money(lastPost)} post-money. With no share changes since, the company now raises ${money(inv)} at ${money(pre)} pre-money. How would you describe this round?`,
        options: ["A down round", "An up round", "A flat round"],
        steps: [`Compare the new pre-money (${money(pre)}) with the last post-money (${money(lastPost)})`, `So this is ${answer === 1 ? "an" : "a"} ${names[answer]} round`],
        traps: [0, 1, 2].filter((i) => i !== answer).map((i) => ({ value: i, tip: "Raising money does not by itself say which kind of round it is. Compare the new pre-money with the last post-money." })),
      };
    }
  }
}

// Reads "20%", "$10M", "10,000,000", "2M" and similar into the question's unit.
export function parseAnswer(raw: string, unit: Unit): number | null {
  const s = raw.trim().toLowerCase().replace(/[$,%\s]/g, "");
  const m = s.match(/^(-?\d*\.?\d+)(k|m|million|b)?$/);
  if (!m) return null;
  let n = Number(m[1]);
  const suffix = m[2];
  const scale = suffix === "k" ? 1e3 : suffix === "b" ? 1e9 : suffix ? 1e6 : 1;
  if (unit === "$M") {
    if (suffix) return (n * scale) / 1e6;
    return Math.abs(n) >= 100000 ? n / 1e6 : n; // full dollars were typed
  }
  if (suffix) n *= scale;
  return n;
}

const close = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.051, Math.abs(b) * 0.001);
const closeFor = (a: number, b: number, unit: Unit) =>
  unit === "choice" ? a === b : unit === "$" ? Math.abs(a - b) <= 0.006 : close(a, b);

export interface Feedback { correct: boolean; tip: string }

// Simulated AI feedback: matches the answer against known mistake patterns.
export function giveFeedback(q: Question, value: number): Feedback {
  if (closeFor(value, q.answer, q.unit)) {
    return { correct: true, tip: `Correct. You applied: ${CONCEPTS[q.concept].rule}` };
  }
  if (q.unit === "%" && value > 0 && value <= 1 && close(value * 100, q.answer)) {
    return { correct: false, tip: `Your math is right, but write it as a percentage (${pct(q.answer)}, not ${value}).` };
  }
  const trap = q.traps.find((t) => closeFor(value, t.value, q.unit));
  return { correct: false, tip: trap ? trap.tip : `Not quite. Start from this rule: ${CONCEPTS[q.concept].rule}` };
}

export function formatAnswer(q: Question): string {
  if (q.unit === "choice") return q.options![q.answer];
  if (q.unit === "$M") return money(q.answer);
  if (q.unit === "%") return pct(q.answer);
  if (q.unit === "$") return `$${q.answer.toFixed(2)}`;
  return `${Math.round(q.answer).toLocaleString("en-US")} shares`;
}

export const TEST_PLAN: ConceptId[] = ["post", "pre", "ownership", "dilution", "shares", "rounds", "dilution", "interpret"];
export const CONCEPT_IDS = Object.keys(CONCEPTS) as ConceptId[];
