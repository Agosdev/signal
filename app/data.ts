export const topics = [
  "Identity verification",
  "Transaction delays",
  "Unclear fees",
  "Customer support",
  "Other",
];
export const tones = ["Negative", "Positive", "Neutral"];
export const sources = ["App review", "Interview", "Support chat", "Survey"];
export const periods = ["Nov 29 – Dec 28, 2026", "Oct 30 – Nov 28, 2026"];
const phrases = [
  [
    [
      "My ID was rejected without a reason",
      "The selfie check keeps restarting",
      "I cannot finish verification after uploading my passport",
      "The camera rejected a clear photo",
    ],
    [
      "My ID was approved on the first try",
      "The selfie instructions were clear",
    ],
    ["I used a passport for verification", "I submitted my ID for review"],
  ],
  [
    [
      "The transfer is still pending",
      "My recipient is still waiting",
      "The arrival estimate was wrong",
      "My payout missed the deadline",
    ],
    ["The money arrived instantly", "The transfer was on time"],
    ["I checked the transfer status", "I scheduled a payout"],
  ],
  [
    [
      "The final charge was unexpected",
      "I could not find the exchange fee",
      "The total changed at checkout",
      "I only saw the fee on my receipt",
    ],
    ["The price breakdown was helpful", "The fee matched the estimate"],
    ["I checked the conversion rate", "I downloaded a fee statement"],
  ],
  [
    [
      "The agent never replied",
      "The chat closed before I got help",
      "I had to explain my issue twice",
      "The bot kept repeating itself",
    ],
    ["The agent resolved my issue quickly", "Chat support was helpful"],
    ["I contacted the help desk", "I opened a support ticket"],
  ],
  [
    [
      "The app froze on launch",
      "Notifications arrived twice",
      "The dashboard was slow",
      "I could not export a receipt",
    ],
    ["The new layout is easy to use", "I like the payment shortcuts"],
    ["I opened my account settings", "I updated my preferences"],
  ],
];
const contexts = [
  "during setup",
  "on my phone",
  "after the update",
  "this morning",
  "while traveling",
  "on my second visit",
  "yesterday",
  "after signing in",
  "on my tablet",
  "last week",
  "on a new device",
  "this afternoon",
];
export const dateAt = (period: number, day: number) =>
  new Date(Date.UTC(2026, 11, 28 - 30 * period - 29 + day))
    .toISOString()
    .slice(0, 10);
export const feedback = [
  [42, 30, 24, 18, 6],
  [30, 25, 18, 12, 5],
].flatMap((counts, period) => {
  let seed = 72 + period;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return [
    counts,
    topics.map(() => 20),
    topics.map(() => (period ? 12 : 16)),
  ].flatMap((group, s) =>
    group.flatMap((count, t) =>
      Array.from({ length: count }, (_, i) => {
        const lines = phrases[t][s];
        return {
          id:
            "FB-" +
            (period ? 2000 : 1000) +
            "-" +
            t +
            s +
            String(i).padStart(2, "0"),
          period,
          date: dateAt(period, Math.floor(random() * 30)),
          topic: topics[t],
          tone: tones[s],
          source: sources[Math.floor(random() * 4)],
          text:
            lines[i % lines.length] +
            " " +
            contexts[Math.floor(i / lines.length)] +
            ".",
        };
      }),
    ),
  );
});
export type Entry = (typeof feedback)[number];
export const brands = ["VelaMint", "OrbiSend", "KiteLedger", "NaroLoop"];
export const observations = [
  [
    "Shows a rejection reason and a photo retake guide.",
    "Checks for glare before submission.",
    "Offers manual review after two failed attempts.",
    null,
  ],
  [
    "Displays an estimated arrival window.",
    null,
    "Sends alerts when settlement is late.",
    "Shows a timeline for pending transfers.",
  ],
  [
    "Previews the total before confirmation.",
    "Separates provider and network fees.",
    null,
    "Shows an itemized exchange quote.",
  ],
  [
    null,
    "Keeps chat history between sessions.",
    "Offers a callback queue.",
    "Shows the expected wait time.",
  ],
  ["Exports PDF receipts.", null, null, "Groups payment alerts."],
].flatMap((row, t) =>
  row.flatMap((text, b) =>
    text
      ? [{ id: "MI-" + t + b, text, topic: topics[t], brand: brands[b] }]
      : [],
  ),
);
