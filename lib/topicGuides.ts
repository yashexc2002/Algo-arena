export type TopicGuide = {
  summary: string;
  whenToUse: string[];
  coreStrategy: string[];
  complexity: {
    time: string;
    space: string;
  };
  commonMistakes: string[];
};

type TopicSlug =
  | "two-pointers"
  | "sliding-window"
  | "prefix-sum"
  | "binary-search"
  | "sorting"
  | "linked-list"
  | "stack"
  | "queue"
  | "recursion"
  | "backtracking"
  | "tree"
  | "heap-(priority-queue)"
  | "greedy"
  | "breadth-first-search-(bfs)"
  | "graph-theory"
  | "matrix"
  | "dynamic-programming";

export const topicGuides: Record<TopicSlug, TopicGuide> = {
  "two-pointers": {
    summary:
      "Two pointers track two positions and move them according to an invariant, often replacing a nested scan with one linear pass. Interviewers use this pattern to test whether ordering or movement constraints let you rule out many candidate pairs at once.",
    whenToUse: [
      "The input is sorted and asks for a pair or range meeting a target.",
      "You need to compare values from opposite ends, such as a palindrome check.",
      "An array must be compacted or partitioned in place.",
      "Two sequences need to be merged while preserving order.",
    ],
    coreStrategy: [
      "Choose pointer positions that match the structure of the problem: opposite ends or adjacent scanning positions.",
      "Write down what each pointer movement proves about the candidates you can discard.",
      "Evaluate the current pair, then move only the pointer justified by that invariant.",
      "Handle duplicates and crossing boundaries explicitly before returning the result.",
    ],
    complexity: {
      time: "Usually O(n) when each pointer moves only forward or inward.",
      space: "Usually O(1) extra space for in-place scans.",
    },
    commonMistakes: [
      "Moving a pointer without proving that the discarded candidates cannot be answers.",
      "Skipping duplicate values at the wrong time and missing a valid combination.",
      "Using the sorted-array reasoning on input that is not actually ordered.",
    ],
  },
  "sliding-window": {
    summary:
      "A sliding window maintains information about a contiguous range while its left and right boundaries move through the input. Interviewers test whether you can update that information incrementally instead of recomputing every substring or subarray.",
    whenToUse: [
      "The problem asks for a longest, shortest, or count of contiguous ranges.",
      "A fixed-length window must be evaluated at every position.",
      "A variable-length range must satisfy a condition such as at most K distinct values.",
      "The window property can be restored by moving the left boundary forward.",
    ],
    coreStrategy: [
      "Define exactly what the current window contains and what makes it valid.",
      "Extend the right boundary and add the new value to the window state.",
      "While the window violates its constraint, remove values from the left and advance the left boundary.",
      "Update the answer at the point required by the problem: before or after shrinking.",
    ],
    complexity: {
      time: "Usually O(n), because each boundary advances at most n times.",
      space: "O(1) for fixed-size summaries, or O(k) for a frequency map of window values.",
    },
    commonMistakes: [
      "Applying a variable window when negative values make the validity condition non-monotonic.",
      "Updating the best answer before the window is valid or after the wrong boundary move.",
      "Forgetting to remove a key from a frequency map when its count reaches zero.",
    ],
  },
  "prefix-sum": {
    summary:
      "Prefix sums turn the sum of a range into the difference between two cumulative totals. Interviewers use them to see whether you can reuse prior work, especially when negative values make a sliding window unreliable.",
    whenToUse: [
      "Many range-sum queries must be answered on an unchanged array.",
      "You need to count subarrays whose sum equals a target.",
      "A cumulative balance or running total is part of the condition.",
      "Negative values prevent the usual expand-and-shrink window strategy.",
    ],
    coreStrategy: [
      "Define a prefix value as the total before or through a particular index, and use that convention consistently.",
      "For a target range sum, rearrange the condition into a lookup between the current prefix and an earlier prefix.",
      "Store the earliest index or frequency of each prefix, depending on whether the question asks for a longest range or a count.",
      "Seed the map with the empty prefix when a range can begin at index zero.",
    ],
    complexity: {
      time: "Usually O(n) expected with a hash map, or O(1) per query after O(n) preprocessing.",
      space: "O(n) for stored prefix values or prefix frequencies.",
    },
    commonMistakes: [
      "Omitting the initial zero prefix and missing ranges that start at the first element.",
      "Using a set when repeated prefix sums must be counted.",
      "Mixing inclusive and exclusive prefix definitions and creating an off-by-one error.",
    ],
  },
  "binary-search": {
    summary:
      "Binary search repeatedly halves a sorted range or a monotonic answer space while preserving a boundary invariant. Interviewers test careful reasoning about which half can be discarded, not just memorizing a loop template.",
    whenToUse: [
      "The input is sorted and asks for a value, insertion point, or first/last occurrence.",
      "A yes/no feasibility test changes monotonically as a candidate answer changes.",
      "You need the minimum feasible or maximum valid value.",
      "A rotated sorted structure still has an identifiable ordered half.",
    ],
    coreStrategy: [
      "Choose a closed or half-open interval and state what its boundaries mean.",
      "Compute the midpoint safely and test the condition that separates valid from invalid candidates.",
      "Update a boundary so the invariant remains true and the interval strictly shrinks.",
      "When the loop ends, interpret the boundary value rather than assuming it is the answer.",
    ],
    complexity: {
      time: "O(log n) probes for a range of n candidates, multiplied by the cost of each feasibility check.",
      space: "O(1) iterative space, excluding any space used by the feasibility check.",
    },
    commonMistakes: [
      "Using inconsistent interval rules and either skipping a candidate or looping forever.",
      "Returning the last midpoint instead of the boundary implied by the invariant.",
      "Searching an answer range without proving the feasibility predicate is monotonic.",
    ],
  },
  sorting: {
    summary:
      "Sorting establishes an order that makes later comparisons, grouping, or greedy choices simpler. Interviewers test whether you can choose an ordering that exposes the structure of the problem and handle ties deliberately.",
    whenToUse: [
      "You need to group equal values or remove duplicates.",
      "A two-pointer or interval strategy depends on ordered input.",
      "The solution repeatedly selects the next smallest or largest item.",
      "A greedy choice becomes clear after sorting by a start, end, size, or priority.",
    ],
    coreStrategy: [
      "Identify the relation that the next step needs, then sort by the key that makes that relation visible.",
      "Define a comparator that correctly handles equality and any secondary tie-breaker.",
      "Scan once after sorting while maintaining the smallest useful state.",
      "Account for whether the input may be mutated and whether stable ordering matters.",
    ],
    complexity: {
      time: "Typically O(n log n) for comparison sorting, followed by any additional scan.",
      space: "Depends on the sorting implementation; auxiliary space is often O(n) or O(log n).",
    },
    commonMistakes: [
      "Choosing a sort key that does not support the greedy or scanning argument.",
      "Writing a comparator that violates transitivity or treats equal items inconsistently.",
      "Ignoring the cost of sorting when the desired solution must be linear.",
    ],
  },
  "linked-list": {
    summary:
      "Linked-list problems are solved by changing links while carefully preserving access to the remaining nodes. Interviewers use them to assess pointer invariants, boundary handling, and whether you can avoid unnecessary extra storage.",
    whenToUse: [
      "The task reverses, merges, splits, or reorders nodes.",
      "You need to detect a cycle or find a midpoint.",
      "Insertions or deletions are defined relative to a node.",
      "The input is a singly or doubly linked structure rather than an indexed array.",
    ],
    coreStrategy: [
      "Decide what each pointer represents and draw the before-and-after links for a small example.",
      "Use a dummy node when head changes or edge cases would otherwise need separate branches.",
      "Save the next node before rewiring a link so the rest of the list stays reachable.",
      "Check empty, one-node, and tail cases, then return the correct new head.",
    ],
    complexity: {
      time: "Usually O(n) for one traversal; O(1) per local pointer change.",
      space: "Often O(1) extra space for iterative pointer manipulation.",
    },
    commonMistakes: [
      "Overwriting a next pointer before saving the rest of the list.",
      "Forgetting to update the head or tail after a reversal or deletion.",
      "Advancing a fast pointer without checking that the intermediate node exists.",
    ],
  },
  stack: {
    summary:
      "A stack keeps the most recently added unresolved item available first, which fits nested structure and monotonic candidate problems. Interviewers test whether you can state what each stored item is waiting for and when it becomes resolved.",
    whenToUse: [
      "Opening and closing symbols or nested expressions must be matched.",
      "Each item needs the next greater, smaller, or otherwise qualifying item.",
      "A sequence must be processed in reverse insertion order.",
      "A depth-first traversal needs an explicit worklist.",
    ],
    coreStrategy: [
      "Define what an entry on the stack represents and what condition resolves it.",
      "For a monotonic stack, choose increasing or decreasing order based on the requested comparison.",
      "Pop while the current item resolves the top entry, recording each result once.",
      "Push the current item only after processing all entries it resolves, and handle items left unresolved.",
    ],
    complexity: {
      time: "Usually O(n) for monotonic-stack scans because each item is pushed and popped at most once.",
      space: "O(n) in the worst case for unresolved entries.",
    },
    commonMistakes: [
      "Choosing the wrong monotonic order for next-greater versus previous-smaller queries.",
      "Popping on equality when duplicate values require a different tie rule.",
      "Using values where indices are needed to calculate distances or fill result positions.",
    ],
  },
  queue: {
    summary:
      "A queue processes items in first-in, first-out order, preserving the order in which work is discovered. Interviewers use it to test level-by-level exploration and fair processing of pending tasks.",
    whenToUse: [
      "A graph or tree must be explored breadth-first.",
      "The shortest number of edges is needed in an unweighted graph.",
      "Tasks or events are processed in arrival order.",
      "A simulation advances through a frontier of currently available states.",
    ],
    coreStrategy: [
      "Enqueue the starting state and mark it discovered at the moment it enters the queue.",
      "Remove from the front, then add each eligible unseen neighbor to the back.",
      "For level-based problems, capture the queue length before processing a level.",
      "Track distance or parent information when the result needs a path, not just reachability.",
    ],
    complexity: {
      time: "O(V + E) for graph traversal, or O(n) when each item is processed once.",
      space: "O(V) worst case for the queue and visited state.",
    },
    commonMistakes: [
      "Marking nodes visited only when removed, allowing duplicates to flood the queue.",
      "Using a stack-like array operation that makes front removal O(n).",
      "Forgetting to snapshot the current queue size when processing discrete levels.",
    ],
  },
  recursion: {
    summary:
      "Recursion expresses a problem through smaller instances of the same problem and combines their results. Interviewers use it to evaluate decomposition, base cases, and whether the call stack matches the shape of the input.",
    whenToUse: [
      "A tree or nested structure naturally contains smaller instances.",
      "The solution divides input into independent subproblems.",
      "A depth-first exploration is easier to express with local state.",
      "The recurrence or mathematical definition is naturally recursive.",
    ],
    coreStrategy: [
      "State precisely what one call promises to compute or return.",
      "Write base cases for the smallest valid and invalid inputs.",
      "Make progress toward a base case on every recursive path.",
      "Combine child results only after confirming what each recursive call returns.",
    ],
    complexity: {
      time: "Depends on the number and size of subproblems and the work performed per call.",
      space: "O(h) call-stack space for recursion depth h, excluding output and allocations.",
    },
    commonMistakes: [
      "A missing base case or a recursive call that does not make progress.",
      "Recomputing the same subproblem without memoization when states overlap.",
      "Underestimating maximum call-stack depth on skewed or very large input.",
    ],
  },
  backtracking: {
    summary:
      "Backtracking explores a decision tree, temporarily applies a choice, and undoes it after exploring that branch. Interviewers use it to test complete search, constraint-based pruning, and disciplined restoration of shared state.",
    whenToUse: [
      "The task asks to generate all valid subsets, permutations, or combinations.",
      "A candidate solution is built one decision at a time.",
      "Constraints can reject a partial candidate before it is complete.",
      "The output requires exploring alternatives rather than finding one local optimum.",
    ],
    coreStrategy: [
      "Represent the partial answer and list the choices available at the current depth.",
      "Reject branches as soon as they violate a constraint.",
      "Choose one option, recurse with the updated state, and undo the change before trying the next option.",
      "Copy the completed path into the result so later mutations cannot change saved answers.",
    ],
    complexity: {
      time: "Often exponential, such as O(b^d), where b is branching factor and d is decision depth.",
      space: "Usually O(d) auxiliary recursion and path space, plus the required output.",
    },
    commonMistakes: [
      "Failing to undo a choice and leaking state into sibling branches.",
      "Adding a mutable path directly to results without copying it.",
      "Pruning with a condition that removes valid solutions.",
    ],
  },
  tree: {
    summary:
      "Tree algorithms use parent-child structure to solve problems through traversal, subtree summaries, or ordered-search properties. Interviewers test whether you can choose a traversal and define exactly what information moves between a node and its parent.",
    whenToUse: [
      "The input is hierarchical or asks for a path, depth, or subtree property.",
      "A binary-search-tree ordering property can guide navigation.",
      "The answer depends on combining results from child subtrees.",
      "Nodes must be explored by depth or nearest level.",
    ],
    coreStrategy: [
      "Choose preorder, inorder, postorder, or level order based on when information is needed.",
      "Define the recursive return value for a subtree before writing the recurrence.",
      "Handle a null node as the base case and combine child values consistently.",
      "For BFS, track levels explicitly; for BSTs, use bounds when validating the whole subtree.",
    ],
    complexity: {
      time: "Usually O(n), visiting each node once.",
      space: "O(h) for depth-first recursion or up to O(w) for a breadth-first level of width w.",
    },
    commonMistakes: [
      "Checking only a node's immediate children instead of enforcing BST bounds through descendants.",
      "Mixing global answer updates with return values that have different meanings.",
      "Assuming a balanced height when the tree may be completely skewed.",
    ],
  },
  "heap-(priority-queue)": {
    summary:
      "A heap maintains quick access to the smallest or largest item while keeping the rest only partially ordered. Interviewers test whether you can maintain a useful frontier without sorting or repeatedly scanning every candidate.",
    whenToUse: [
      "Only the top K, Kth item, or current median is needed.",
      "The next task always depends on the smallest or largest available priority.",
      "A stream of values must be processed incrementally.",
      "Merging multiple already-sorted sequences requires repeatedly choosing the next minimum.",
    ],
    coreStrategy: [
      "Choose a min-heap or max-heap based on which candidate must be retrieved first.",
      "For top K, keep the heap bounded to K elements and discard the least useful candidate.",
      "For repeated scheduling, pop the next priority and insert any newly available work.",
      "State the cost of each push and pop, and distinguish the heap root from a fully sorted order.",
    ],
    complexity: {
      time: "O(log n) per insertion or removal; top K over n values is commonly O(n log k).",
      space: "O(k) for a bounded top-K heap, or O(n) when all candidates are retained.",
    },
    commonMistakes: [
      "Using the wrong heap direction and retaining the wrong K candidates.",
      "Assuming the heap array is fully sorted beyond its root.",
      "Keeping stale entries in lazy-deletion solutions without validating the top before use.",
    ],
  },
  greedy: {
    summary:
      "A greedy algorithm commits to a locally attractive choice and relies on a proof that this choice can be part of an optimal solution. Interviewers test the proof as much as the implementation, since a plausible local rule is not automatically correct.",
    whenToUse: [
      "Intervals or tasks can be ordered by a key such as end time or cost.",
      "A local choice leaves at least as much room for every future choice.",
      "The problem asks for a minimum number of resources or maximum compatible set.",
      "An exchange argument or cut-style invariant can justify each commitment.",
    ],
    coreStrategy: [
      "Propose a precise local rule and identify the state it preserves.",
      "Try a small counterexample before trusting the rule.",
      "Prove that replacing an optimal solution's choice with yours does not make it worse.",
      "Implement the rule in the required order and account for ties and boundary conventions.",
    ],
    complexity: {
      time: "Often O(n log n) for sorting followed by an O(n) greedy scan.",
      space: "Usually O(1) extra after sorting in place, or O(n) if reordered data is copied.",
    },
    commonMistakes: [
      "Treating a plausible heuristic as a proof of optimality.",
      "Sorting by a convenient-looking field that does not support the exchange argument.",
      "Handling interval endpoints inconsistently, especially when touching endpoints are allowed.",
    ],
  },
  "breadth-first-search-(bfs)": {
    summary:
      "Breadth-first search explores a graph in layers, so the first visit to a node gives a shortest path measured in edges when all edges have equal cost. Interviewers test queue discipline, visited-state handling, and correct modeling of implicit neighbors.",
    whenToUse: [
      "The shortest path is needed in an unweighted graph or grid.",
      "The task asks for minimum moves, transformations, or steps.",
      "Reachable states must be explored in increasing distance order.",
      "A tree or graph question depends on level boundaries.",
    ],
    coreStrategy: [
      "Model each position or configuration as a node and list its legal neighbors.",
      "Initialize the queue with the source and mark it visited immediately.",
      "Process one layer at a time when distance or level output is required.",
      "Store parent links or distance values if the actual shortest path must be reconstructed.",
    ],
    complexity: {
      time: "O(V + E) for an explicit graph; proportional to states plus generated transitions for an implicit graph.",
      space: "O(V) for the queue, visited state, and optional parent or distance maps.",
    },
    commonMistakes: [
      "Marking a state visited when dequeued, allowing it to be queued many times.",
      "Using BFS for weighted edges where a cheaper path may arrive later.",
      "Forgetting to encode all state dimensions in the visited key.",
    ],
  },
  "graph-theory": {
    summary:
      "Graph problems model entities as vertices and relationships as edges, then use traversal or structural algorithms to answer connectivity and ordering questions. Interviewers test whether you can select the right representation and reason about directedness, cycles, and edge costs.",
    whenToUse: [
      "The input describes dependencies, routes, connections, or reachability.",
      "You need connected components, cycle detection, or a topological ordering.",
      "A shortest-path question includes weighted or unweighted edges.",
      "Groups can be merged efficiently with a disjoint-set structure.",
    ],
    coreStrategy: [
      "Choose an adjacency list or matrix based on graph density and the required operations.",
      "Clarify whether edges are directed, weighted, and possibly duplicated.",
      "Select DFS, BFS, topological sorting, shortest path, or union-find to match the question.",
      "Track visited state, parent or indegree data as required, and analyze both vertices and edges.",
    ],
    complexity: {
      time: "A standard traversal is O(V + E); specialized algorithms have their own edge and vertex costs.",
      space: "Adjacency-list storage is O(V + E), plus O(V) traversal or algorithm state.",
    },
    commonMistakes: [
      "Building only one direction of an edge when the graph is undirected.",
      "Using a visited flag that loses necessary state in directed cycle or path problems.",
      "Applying an unweighted shortest-path method to edges with different costs.",
    ],
  },
  matrix: {
    summary:
      "Matrix problems treat each cell as a state whose neighbors and boundaries must be modeled precisely. Interviewers test careful indexing, traversal order, and whether you can avoid revisiting cells or recomputing rectangular aggregates.",
    whenToUse: [
      "The input is a grid and asks for regions, paths, or connected components.",
      "Movement is restricted to neighboring cells or a fixed set of directions.",
      "Rows, columns, or submatrices have cumulative-sum queries.",
      "A traversal follows a geometric order such as spiral or diagonal order.",
    ],
    coreStrategy: [
      "Record row and column counts separately and define the legal neighbor directions.",
      "Check bounds before reading a cell and decide whether visited state is separate or encoded in place.",
      "Use DFS/BFS for connected regions, or row and column prefixes for repeated rectangle sums.",
      "Test one-row, one-column, empty, and edge-corner cases with a small grid.",
    ],
    complexity: {
      time: "Usually O(R × C) when each cell is processed a constant number of times.",
      space: "O(R × C) for a separate visited matrix or queue in the worst case; sometimes O(1) extra in-place.",
    },
    commonMistakes: [
      "Swapping row and column bounds on non-square matrices.",
      "Marking cells too late and enqueueing the same cell repeatedly.",
      "Updating a matrix in place before the original neighbor values are no longer needed.",
    ],
  },
  "dynamic-programming": {
    summary:
      "Dynamic programming stores answers to overlapping subproblems so each state is solved once. Interviewers test whether you can define a sufficient state, derive a correct recurrence, and choose an evaluation order that supplies every dependency.",
    whenToUse: [
      "A problem asks for a count, optimum, or feasibility over many choices.",
      "Different decision paths reach the same subproblem.",
      "A sequence or grid can be described by a prefix, position, capacity, or pair of indices.",
      "A recurrence depends on smaller states and a memoized search avoids repeated work.",
    ],
    coreStrategy: [
      "Define the state in one sentence, including exactly what its indices or parameters represent.",
      "Derive transitions by listing the final choice that could lead to the state.",
      "Set base cases, then memoize recursion or choose a bottom-up order that computes dependencies first.",
      "Estimate states times transitions, and only then consider reducing memory to the values still needed.",
    ],
    complexity: {
      time: "Usually O(number of states × transitions per state).",
      space: "Usually O(number of states), with possible reductions when only a few prior layers are needed.",
    },
    commonMistakes: [
      "Defining a state that omits information needed to determine future choices.",
      "Getting transition boundaries or base cases wrong for empty and smallest inputs.",
      "Optimizing memory before confirming that the iteration order preserves required dependencies.",
    ],
  },
};

function isTopicSlug(value: string): value is TopicSlug {
  return Object.prototype.hasOwnProperty.call(topicGuides, value);
}

export function getTopicGuide(slug: string): TopicGuide | undefined {
  return isTopicSlug(slug) ? topicGuides[slug] : undefined;
}
