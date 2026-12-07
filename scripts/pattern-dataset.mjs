    // scripts/pattern-dataset.mjs
// 17 DSA topics ke liye training samples, UI clues aur 1-line hints

export const PATTERN_DATASET = [
  {
    name: "Two Pointers",
    clues: ["sorted array", "pair", "palindrome", "in-place", "opposite ends", "triplet"],
    hint: "Use left and right pointers moving inward or at different speeds to avoid nested loops.",
    samples: [
      "Given a sorted array of integers find two numbers that add up to a target sum",
      "Check if a given string is a valid palindrome ignoring non-alphanumeric characters",
      "Remove duplicates from a sorted array in-place without using extra space",
      "Find two vertical lines that together with the x-axis form a container holding the most water",
      "Find all unique triplets in the array whose sum equals zero three sum",
      "Move all zeroes to the end of the array while maintaining relative order in-place"
    ]
  },
  {
    name: "Sliding Window",
    clues: ["contiguous", "subarray", "substring", "window", "longest", "at most k"],
    hint: "Expand the right pointer to include elements and shrink the left pointer when the condition breaks.",
    samples: [
      "Find the length of the longest substring without repeating characters",
      "Find the maximum sum of any contiguous subarray of size k",
      "Find the minimum window substring of s that contains all characters of string t",
      "Longest subarray containing at most k distinct elements or flipping at most k zeroes",
      "Find all starting indices of anagrams of string p inside string s",
      "Minimum size contiguous subarray whose sum is greater than or equal to target"
    ]
  },
  {
    name: "Prefix Sum",
    clues: ["range sum", "subarray sum", "cumulative", "divisible by k", "pivot", "queries"],
    hint: "Precompute running totals so any subarray sum between index i and j is answered in O(1).",
    samples: [
      "Count total number of continuous subarrays whose sum equals k",
      "Answer multiple immutable range sum queries between left and right indices quickly",
      "Find the pivot index where sum of numbers to the left equals sum to the right",
      "Return array where each element is the product of all elements except itself without division",
      "Check if array has a continuous subarray of size at least two whose sum is a multiple of k",
      "Find the longest subarray with equal number of zeroes and ones using running sum"
    ]
  },
  {
    name: "Binary Search",
    clues: ["sorted", "log n", "rotated", "minimum speed", "peak element", "search space"],
    hint: "Halve the sorted array or monotonic answer space each step to reach O(log n) time.",
    samples: [
      "Search for a target value in a sorted array in O(log n) time complexity",
      "Search a target element in a rotated sorted array with distinct integers",
      "Find the first and last starting and ending position of a target in a sorted array",
      "Find the minimum eating speed k so Koko can eat all banana piles within h hours",
      "Find a peak element strictly greater than its neighbors in logarithmic time",
      "Allocate minimum number of pages or capacity to ship packages within d days"
    ]
  },
  {
    name: "Sorting",
    clues: ["intervals", "merge", "overlap", "sort", "order", "frequency"],
    hint: "Sort elements or interval start times first so overlapping or adjacent items line up cleanly.",
    samples: [
      "Merge all overlapping intervals and return an array of non-overlapping intervals",
      "Sort an array containing only 0s 1s and 2s in-place dutch national flag",
      "Arrange a list of non-negative integers so they form the largest possible number",
      "Sort characters or elements of an array in decreasing order of their frequency",
      "Determine if a person can attend all meetings given start and end time intervals",
      "Find the minimum number of intervals to remove to make the rest non-overlapping"
    ]
  },
  {
    name: "Linked List",
    clues: ["linked list", "node", "next pointer", "head", "cycle", "tail"],
    hint: "Manipulate node pointers directly or use fast and slow pointers to find cycles and midpoints.",
    samples: [
      "Reverse a singly linked list iteratively or recursively and return the new head",
      "Determine if a linked list has a cycle or loop using constant memory",
      "Merge two sorted linked lists into one sorted list by splicing nodes together",
      "Remove the nth node from the end of a linked list in one pass",
      "Find the middle node of a singly linked list using slow and fast pointers",
      "Deep copy a linked list where each node contains an additional random pointer"
    ]
  },
  {
    name: "Stack",
    clues: ["parentheses", "brackets", "next greater", "monotonic", "lifo", "histogram"],
    hint: "Use LIFO order or a monotonic stack to track unresolved elements and nearest greater/smaller items.",
    samples: [
      "Determine if an input string of parentheses brackets and braces is valid and balanced",
      "Find the next greater element to the right for each element in the array",
      "Design a stack that supports push pop top and retrieving the minimum element in O(1)",
      "Evaluate the value of an arithmetic expression in Reverse Polish Notation postfix",
      "Given daily temperatures return how many days until a warmer temperature arrives",
      "Find the area of the largest rectangle in a histogram of bar heights"
    ]
  },
  {
    name: "Queue",
    clues: ["fifo", "queue", "deque", "circular", "stream", "recent"],
    hint: "Process items strictly in First-In First-Out order or maintain a monotonic deque for windows.",
    samples: [
      "Implement a first in first out FIFO queue using only two stacks",
      "Design a circular queue ring buffer with fixed capacity supporting enqueue and dequeue",
      "Count the number of recent requests that happened within the past 3000 milliseconds",
      "Find the maximum value inside every sliding window of size k using a double ended queue deque",
      "Find the first non-repeating unique character in a stream of incoming characters",
      "Simulate a print or task buffer processing incoming jobs in arrival order"
    ]
  },
  {
    name: "Recursion",
    clues: ["recursive", "base case", "divide and conquer", "power", "subproblem", "call stack"],
    hint: "Break the problem into smaller identical versions of itself and stop cleanly at the base case.",
    samples: [
      "Calculate x raised to the power n using fast exponentiation divide and conquer",
      "Compute the nth Fibonacci number by breaking into smaller recursive calls",
      "Solve the Tower of Hanoi puzzle moving disks between three rods recursively",
      "Find the kth symbol in row n of a recursively generated binary grammar table",
      "Find the winner of the Josephus circle elimination game using a recurrence relation",
      "Flatten a deeply nested list structure by recursively unpacking sublists"
    ]
  },
  {
    name: "Backtracking",
    clues: ["all subsets", "permutations", "combinations", "n-queens", "sudoku", "valid ways"],
    hint: "Choose an option, explore recursively, then undo the choice to generate all valid configurations.",
    samples: [
      "Generate all possible subsets power set of an integer array without duplicates",
      "Return all possible permutations of an array of distinct integers",
      "Find all unique combinations of candidates that sum up to a target value",
      "Place n queens on an n by n chessboard so no two queens attack each other",
      "Write a program to solve a 9 by 9 Sudoku puzzle by filling empty cells",
      "Generate all combinations of n pairs of well-formed balanced parentheses"
    ]
  },
  {
    name: "Tree",
    clues: ["binary tree", "bst", "root", "leaf", "ancestor", "traversal"],
    hint: "Traverse from root to leaves using DFS (inorder/preorder/postorder) to aggregate subtree results.",
    samples: [
      "Find the maximum depth or height of a binary tree from root to farthest leaf",
      "Invert or mirror a binary tree by swapping left and right children of every node",
      "Determine if a binary tree is a valid Binary Search Tree BST",
      "Find the lowest common ancestor LCA of two given nodes in a binary tree",
      "Calculate the diameter of a binary tree as the longest path between any two nodes",
      "Check if the binary tree has a root-to-leaf path whose node values add up to target sum"
    ]
  },
  {
    name: "Heap (Priority Queue)",
    clues: ["kth largest", "top k", "priority queue", "median stream", "k closest", "min heap"],
    hint: "Maintain a min-heap or max-heap of size K to efficiently fetch extremes in O(log k) time.",
    samples: [
      "Find the kth largest element in an unsorted array without sorting the whole array",
      "Return the k most frequent elements from an integer array",
      "Merge k sorted linked lists into one sorted list using a min heap",
      "Design a data structure to add numbers and find the running median from a data stream",
      "Find the k closest points to the origin on a 2D plane based on Euclidean distance",
      "Schedule CPU tasks with a cooldown interval to minimize total execution time using max heap"
    ]
  },
  {
    name: "Greedy",
    clues: ["minimum jumps", "maximize profit", "locally optimal", "gas station", "coins", "schedule"],
    hint: "Make the locally optimal choice at each step when it guarantees a globally optimal result.",
    samples: [
      "Determine if you can reach the last index of an array where each element is max jump length",
      "Find the starting gas station index to complete a circular route with given gas and cost",
      "Maximize profit by choosing days to buy and sell stock multiple times",
      "Select the maximum number of non-overlapping activities that can be performed by one person",
      "Distribute minimum candies to children standing in a line based on neighbor ratings",
      "Assign cookies to maximize the number of content children based on greed factors"
    ]
  },
  {
    name: "Breadth-First Search (BFS)",
    clues: ["shortest path", "level order", "minimum steps", "unweighted", "rotting", "word ladder"],
    hint: "Explore layer by layer using a queue to guarantee the shortest path in unweighted graphs or grids.",
    samples: [
      "Return the level order traversal of a binary tree nodes level by level from left to right",
      "Find the minimum number of minutes until all fresh oranges in a grid become rotten",
      "Find the length of the shortest transformation sequence from beginWord to endWord word ladder",
      "Find the shortest clear path from top-left to bottom-right in a binary matrix grid",
      "Find the minimum number of turns to open a combination lock avoiding deadend codes",
      "Find the shortest distance from a source node to all nodes in an unweighted graph"
    ]
  },
  {
    name: "Graph Theory",
    clues: ["graph", "edges", "vertices", "topological", "connected components", "dijkstra"],
    hint: "Model relationships as nodes and edges, then apply DFS, Topological Sort, Union-Find, or Dijkstra.",
    samples: [
      "Determine if you can finish all courses given prerequisite pairs cycle detection topological sort",
      "Count the number of connected components or provinces in an undirected graph",
      "Find the shortest weighted path delay time from a source node to all nodes using Dijkstra",
      "Return a deep copy clone of a connected undirected graph given a reference node",
      "Check if an undirected graph is bipartite and can be colored using two colors",
      "Find the minimum spanning tree cost to connect all cities using union find disjoint set"
    ]
  },
  {
    name: "Matrix",
    clues: ["2d matrix", "grid", "rows and columns", "spiral", "rotate", "diagonal"],
    hint: "Track row/column boundaries or coordinate offsets carefully when traversing or transforming a 2D grid.",
    samples: [
      "Return all elements of an m by n 2D matrix in clockwise spiral order",
      "Rotate an n by n 2D matrix image by 90 degrees clockwise in-place",
      "If an element in an m by n matrix is zero set its entire row and column to zeroes",
      "Traverse and print all elements of a 2D grid in diagonal zigzag order",
      "Compute the next state of Conway Game of Life on an m by n board of live and dead cells",
      "Search for a target value in a row-wise and column-wise sorted 2D matrix"
    ]
  },
  {
    name: "Dynamic Programming",
    clues: ["maximum ways", "minimum cost", "subsequence", "knapsack", "overlapping subproblems", "climb stairs"],
    hint: "Store answers to overlapping subproblems (memoization or tabulation) to turn exponential recursion into polynomial time.",
    samples: [
      "Count how many distinct ways you can climb n stairs taking 1 or 2 steps at a time",
      "Find the maximum amount of money you can rob from houses without robbing adjacent houses",
      "Find the fewest number of coins needed to make up a given target amount coin change",
      "Find the length of the longest strictly increasing subsequence in an integer array",
      "Find the length of the longest common subsequence between two strings",
      "Determine if an array can be partitioned into two subsets with equal sum 0 1 knapsack",
      "Find the minimum number of insert delete or replace operations to convert word1 to word2 edit distance"
    ]
  }
];