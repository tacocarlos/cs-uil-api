/**
 * Difficulty and topic tags for problems.
 *
 * Safe to import from client components.
 */

/**
 * How hard a problem is, LeetCode-style, plus `trivial`: every UIL packet
 * opens with a warm-up problem worth the same points as the rest but meant to
 * be solved in minutes, which is problem #1.
 */
export const DIFFICULTIES = ["trivial", "easy", "medium", "hard"] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  trivial: "Trivial",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** Problem #1 of a packet is the warm-up; it is always trivial. */
export const TRIVIAL_PROBLEM_NUMBER = 1;

/**
 * Who set a problem's difficulty and tags. Bulk classification only
 * overwrites labels the model set, never ones an admin chose.
 */
export const LABEL_SOURCES = ["ai", "admin"] as const;

export type LabelSource = (typeof LABEL_SOURCES)[number];

/** A topic or solution technique a problem can be tagged with. */
export interface ProblemTag {
  /** Stable identifier used in URLs and API filters, e.g. "hash-table" */
  slug: string;
  /** Display name, e.g. "Hash Table" */
  name: string;
}

export interface SeedTag extends ProblemTag {
  /** When the tag applies; shown to the classifier, not to students. */
  description: string;
}

/**
 * Turns a display name into a slug: lowercase, words joined by hyphens.
 * "Heap (Priority Queue)" → "heap-priority-queue".
 */
export function tagSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * The starting tag list, modelled on LeetCode's but adjusted for UIL problems,
 * which lean on simulation, parsing and exact output formatting more than
 * on advanced data structures. Inserted by the migration that creates the
 * tags table; admins add more from the problem editor.
 */
export const SEED_TAGS: SeedTag[] = [
  // Data structures
  { slug: "array", name: "Array", description: "Indexing, scanning or updating one-dimensional arrays or lists is central to the solution." },
  { slug: "string", name: "String", description: "Character-level work on strings: building, reversing, comparing, searching or transforming text." },
  { slug: "hash-table", name: "Hash Table", description: "A HashMap or HashSet is used for counting, lookup or deduplication." },
  { slug: "matrix", name: "Matrix", description: "Works on a two-dimensional grid or array: traversal, rotation, neighbours, regions." },
  { slug: "stack", name: "Stack", description: "Uses a stack, e.g. for matching brackets, expression evaluation or undo." },
  { slug: "queue", name: "Queue", description: "Uses a FIFO queue or deque, other than as part of a breadth-first search." },
  { slug: "linked-list", name: "Linked List", description: "Builds or manipulates linked nodes." },
  { slug: "heap-priority-queue", name: "Heap (Priority Queue)", description: "Uses a PriorityQueue to repeatedly take the smallest or largest element." },
  { slug: "ordered-set", name: "Ordered Set", description: "Relies on a TreeMap or TreeSet for sorted iteration, floor/ceiling or range queries." },
  { slug: "tree", name: "Tree", description: "Builds or traverses a tree, such as a binary search tree or a family tree." },
  { slug: "trie", name: "Trie", description: "A prefix tree stores strings or sequences by shared prefixes." },
  { slug: "graph", name: "Graph", description: "Models the input as nodes and edges: adjacency lists or matrices, connectivity, cycles." },

  // Algorithms
  { slug: "sorting", name: "Sorting", description: "Sorting, often with a custom comparator or multiple keys, is a key step." },
  { slug: "binary-search", name: "Binary Search", description: "Binary search over a sorted array or over the answer." },
  { slug: "two-pointers", name: "Two Pointers", description: "Two indices move through a sequence together, e.g. from both ends." },
  { slug: "sliding-window", name: "Sliding Window", description: "Maintains a window over a sequence that grows and shrinks." },
  { slug: "prefix-sum", name: "Prefix Sum", description: "Precomputes running totals for fast range sums, in one or two dimensions." },
  { slug: "greedy", name: "Greedy", description: "Makes the locally best choice at each step, and that is provably optimal." },
  { slug: "recursion", name: "Recursion", description: "The natural solution is recursive, other than as part of DFS or backtracking." },
  { slug: "backtracking", name: "Backtracking", description: "Explores choices recursively and undoes them: permutations, subsets, puzzles." },
  { slug: "dynamic-programming", name: "Dynamic Programming", description: "Builds the answer from overlapping subproblems, by table or memoisation." },
  { slug: "breadth-first-search", name: "Breadth-First Search", description: "BFS, usually for shortest paths in unweighted graphs or grids, or flood fill." },
  { slug: "depth-first-search", name: "Depth-First Search", description: "DFS, for reachability, connected components, flood fill or tree traversal." },
  { slug: "shortest-path", name: "Shortest Path", description: "Dijkstra, Bellman-Ford or Floyd-Warshall on a weighted graph." },
  { slug: "union-find", name: "Union Find", description: "A disjoint-set structure tracks merging groups." },
  { slug: "topological-sort", name: "Topological Sort", description: "Orders tasks or nodes by their dependencies." },
  { slug: "brute-force", name: "Brute Force", description: "Tries every candidate; the input is small enough that this is the intended solution." },

  // Math
  { slug: "math", name: "Math", description: "Arithmetic, formulas or mathematical reasoning drive the solution." },
  { slug: "number-theory", name: "Number Theory", description: "Primes, divisors, GCD/LCM, modular arithmetic or digit properties." },
  { slug: "base-conversion", name: "Base Conversion", description: "Converts numbers between bases such as binary, octal, hexadecimal or Roman numerals." },
  { slug: "bit-manipulation", name: "Bit Manipulation", description: "Uses bitwise operators, masks or binary representations." },
  { slug: "combinatorics", name: "Combinatorics", description: "Counts arrangements or selections: factorials, combinations, Pascal's triangle." },
  { slug: "geometry", name: "Geometry", description: "Points, distances, angles, areas, lines or shapes in the plane." },
  { slug: "big-numbers", name: "Big Numbers", description: "Values overflow long, needing BigInteger or BigDecimal, or exact decimal rounding." },

  // Problem styles common in UIL packets
  { slug: "simulation", name: "Simulation", description: "Follows rules step by step: games, machines, schedules, cellular automata." },
  { slug: "parsing", name: "Parsing", description: "Interpreting structured or irregular text input is a significant part of the work." },
  { slug: "formatting", name: "Formatting", description: "Producing exact output layout is a significant part of the work: alignment, padding, decimal places, ASCII art." },
  { slug: "pattern-printing", name: "Pattern Printing", description: "Prints a picture or shape made of characters, e.g. a triangle, diamond or banner." },
  { slug: "date-time", name: "Date and Time", description: "Calendar or clock arithmetic: days between dates, weekdays, time zones." },
];
