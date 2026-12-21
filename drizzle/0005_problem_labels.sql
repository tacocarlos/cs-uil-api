CREATE TABLE `problem_tags` (
	`problem` integer NOT NULL,
	`tag` integer NOT NULL,
	PRIMARY KEY(`problem`, `tag`),
	FOREIGN KEY (`problem`) REFERENCES `problems`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `problem_tags_tag` ON `problem_tags` (`tag`);--> statement-breakpoint
CREATE TABLE `tags` (
	`id` integer PRIMARY KEY NOT NULL,
	`createdAt` integer,
	`slug` text(64) NOT NULL,
	`name` text(64) NOT NULL,
	`description` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_slug_unique` ON `tags` (`slug`);--> statement-breakpoint
ALTER TABLE `problems` ADD `difficulty` text;--> statement-breakpoint
ALTER TABLE `problems` ADD `labels_source` text;--> statement-breakpoint
-- Seed tags; keep in sync with SEED_TAGS in src/lib/problem-labels.ts.
INSERT INTO `tags` (`slug`, `name`, `description`, `createdAt`) VALUES
	('array', 'Array', 'Indexing, scanning or updating one-dimensional arrays or lists is central to the solution.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('string', 'String', 'Character-level work on strings: building, reversing, comparing, searching or transforming text.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('hash-table', 'Hash Table', 'A HashMap or HashSet is used for counting, lookup or deduplication.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('matrix', 'Matrix', 'Works on a two-dimensional grid or array: traversal, rotation, neighbours, regions.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('stack', 'Stack', 'Uses a stack, e.g. for matching brackets, expression evaluation or undo.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('queue', 'Queue', 'Uses a FIFO queue or deque, other than as part of a breadth-first search.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('linked-list', 'Linked List', 'Builds or manipulates linked nodes.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('heap-priority-queue', 'Heap (Priority Queue)', 'Uses a PriorityQueue to repeatedly take the smallest or largest element.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('ordered-set', 'Ordered Set', 'Relies on a TreeMap or TreeSet for sorted iteration, floor/ceiling or range queries.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('tree', 'Tree', 'Builds or traverses a tree, such as a binary search tree or a family tree.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('trie', 'Trie', 'A prefix tree stores strings or sequences by shared prefixes.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('graph', 'Graph', 'Models the input as nodes and edges: adjacency lists or matrices, connectivity, cycles.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('sorting', 'Sorting', 'Sorting, often with a custom comparator or multiple keys, is a key step.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('binary-search', 'Binary Search', 'Binary search over a sorted array or over the answer.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('two-pointers', 'Two Pointers', 'Two indices move through a sequence together, e.g. from both ends.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('sliding-window', 'Sliding Window', 'Maintains a window over a sequence that grows and shrinks.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('prefix-sum', 'Prefix Sum', 'Precomputes running totals for fast range sums, in one or two dimensions.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('greedy', 'Greedy', 'Makes the locally best choice at each step, and that is provably optimal.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('recursion', 'Recursion', 'The natural solution is recursive, other than as part of DFS or backtracking.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('backtracking', 'Backtracking', 'Explores choices recursively and undoes them: permutations, subsets, puzzles.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('dynamic-programming', 'Dynamic Programming', 'Builds the answer from overlapping subproblems, by table or memoisation.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('breadth-first-search', 'Breadth-First Search', 'BFS, usually for shortest paths in unweighted graphs or grids, or flood fill.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('depth-first-search', 'Depth-First Search', 'DFS, for reachability, connected components, flood fill or tree traversal.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('shortest-path', 'Shortest Path', 'Dijkstra, Bellman-Ford or Floyd-Warshall on a weighted graph.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('union-find', 'Union Find', 'A disjoint-set structure tracks merging groups.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('topological-sort', 'Topological Sort', 'Orders tasks or nodes by their dependencies.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('brute-force', 'Brute Force', 'Tries every candidate; the input is small enough that this is the intended solution.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('math', 'Math', 'Arithmetic, formulas or mathematical reasoning drive the solution.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('number-theory', 'Number Theory', 'Primes, divisors, GCD/LCM, modular arithmetic or digit properties.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('base-conversion', 'Base Conversion', 'Converts numbers between bases such as binary, octal, hexadecimal or Roman numerals.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('bit-manipulation', 'Bit Manipulation', 'Uses bitwise operators, masks or binary representations.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('combinatorics', 'Combinatorics', 'Counts arrangements or selections: factorials, combinations, Pascal''s triangle.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('geometry', 'Geometry', 'Points, distances, angles, areas, lines or shapes in the plane.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('big-numbers', 'Big Numbers', 'Values overflow long, needing BigInteger or BigDecimal, or exact decimal rounding.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('simulation', 'Simulation', 'Follows rules step by step: games, machines, schedules, cellular automata.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('parsing', 'Parsing', 'Interpreting structured or irregular text input is a significant part of the work.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('formatting', 'Formatting', 'Producing exact output layout is a significant part of the work: alignment, padding, decimal places, ASCII art.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('pattern-printing', 'Pattern Printing', 'Prints a picture or shape made of characters, e.g. a triangle, diamond or banner.', CAST(unixepoch('subsec') * 1000 AS integer)),
	('date-time', 'Date and Time', 'Calendar or clock arithmetic: days between dates, weekdays, time zones.', CAST(unixepoch('subsec') * 1000 AS integer));