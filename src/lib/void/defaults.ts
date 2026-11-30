import type { VoidStore } from "./types";

export const QUOTES: { text: string; author: string }[] = [
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger Dijkstra" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "The best way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Less, but better.", author: "Dieter Rams" },
  { text: "Focus is saying no to a thousand good ideas.", author: "Steve Jobs" },
  { text: "Deep work is the superpower of the 21st century.", author: "Cal Newport" },
];

export function emptyStore(): VoidStore {
  return {
    version: 2,
    settings: {
      name: "Rishabh",
      city: "Pindwara",
      accent: "orange",
      use24h: false,
      showSeconds: true,
      background: { enabled: false, rotate: "tab", pinnedId: null, blur: 8, dim: 55 },
    },
    links: [
      { id: "portfolio", title: "Portfolio", url: "https://rishabhgjr.vercel.app", icon: "globe", key: "1" },
      { id: "github", title: "GitHub", url: "https://github.com", icon: "github", key: "2" },
      { id: "linkedin", title: "LinkedIn", url: "https://linkedin.com", icon: "linkedin", key: "3" },
      { id: "leetcode", title: "LeetCode", url: "https://leetcode.com", icon: "leetcode", key: "4" },
      { id: "youtube", title: "YouTube", url: "https://youtube.com", icon: "youtube", key: "5" },
    ],
    tasks: [],
    captures: [],
  };
}
