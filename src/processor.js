const VALID_EDGE_REGEX = /^([A-Z])->([A-Z])$/;

function isValidFormat(entry) {
  const trimmed = String(entry ?? "").trim();
  const match = trimmed.match(VALID_EDGE_REGEX);
  if (!match) {
    return { valid: false, normalized: trimmed };
  }
  const [, parent, child] = match;
  if (parent === child) {
    return { valid: false, normalized: trimmed };
  }
  return { valid: true, normalized: `${parent}->${child}`, parent, child };
}

function buildNestedTree(root, adjacency) {
  const build = (node) => {
    const children = adjacency.get(node) || [];
    const output = {};
    for (const child of children) {
      output[child] = build(child);
    }
    return output;
  };
  return { [root]: build(root) };
}

function computeDepth(root, adjacency) {
  const dfs = (node) => {
    const children = adjacency.get(node) || [];
    if (children.length === 0) {
      return 1;
    }
    let best = 0;
    for (const child of children) {
      best = Math.max(best, dfs(child));
    }
    return best + 1;
  };
  return dfs(root);
}

function hasCycleForRoot(root, adjacency) {
  const state = new Map();

  const visit = (node) => {
    const current = state.get(node) || 0;
    if (current === 1) {
      return true;
    }
    if (current === 2) {
      return false;
    }
    state.set(node, 1);
    const children = adjacency.get(node) || [];
    for (const child of children) {
      if (visit(child)) {
        return true;
      }
    }
    state.set(node, 2);
    return false;
  };

  return visit(root);
}

function buildUndirectedGraph(edges) {
  const graph = new Map();
  const addNode = (node) => {
    if (!graph.has(node)) {
      graph.set(node, new Set());
    }
  };
  for (const { parent, child } of edges) {
    addNode(parent);
    addNode(child);
    graph.get(parent).add(child);
    graph.get(child).add(parent);
  }
  return graph;
}

function connectedComponents(undirectedGraph, nodeOrder) {
  const seen = new Set();
  const components = [];

  for (const node of undirectedGraph.keys()) {
    if (seen.has(node)) {
      continue;
    }
    const stack = [node];
    seen.add(node);
    const component = [];
    while (stack.length > 0) {
      const current = stack.pop();
      component.push(current);
      for (const neighbor of undirectedGraph.get(current)) {
        if (!seen.has(neighbor)) {
          seen.add(neighbor);
          stack.push(neighbor);
        }
      }
    }
    component.sort();
    let firstSeenIndex = Number.MAX_SAFE_INTEGER;
    for (const n of component) {
      firstSeenIndex = Math.min(firstSeenIndex, nodeOrder.get(n) ?? Number.MAX_SAFE_INTEGER);
    }
    components.push({ nodes: component, firstSeenIndex });
  }

  components.sort((a, b) => {
    if (a.firstSeenIndex !== b.firstSeenIndex) {
      return a.firstSeenIndex - b.firstSeenIndex;
    }
    return a.nodes[0].localeCompare(b.nodes[0]);
  });

  return components.map((item) => item.nodes);
}

function processEdges(data, identity) {
  const rawEntries = Array.isArray(data) ? data : [];
  const invalid_entries = [];
  const duplicate_edges = [];
  const duplicateSet = new Set();
  const seenEdgeSet = new Set();
  const acceptedEdges = [];
  const childToParent = new Map();
  const nodeOrder = new Map();
  let orderCounter = 0;

  for (const item of rawEntries) {
    const parsed = isValidFormat(item);
    if (!parsed.valid) {
      invalid_entries.push(parsed.normalized);
      continue;
    }

    const edgeKey = parsed.normalized;
    if (seenEdgeSet.has(edgeKey)) {
      if (!duplicateSet.has(edgeKey)) {
        duplicate_edges.push(edgeKey);
        duplicateSet.add(edgeKey);
      }
      continue;
    }
    seenEdgeSet.add(edgeKey);

    if (childToParent.has(parsed.child)) {
      // First encountered parent-child relationship wins for multi-parent nodes.
      continue;
    }
    childToParent.set(parsed.child, parsed.parent);
    if (!nodeOrder.has(parsed.parent)) {
      nodeOrder.set(parsed.parent, orderCounter++);
    }
    if (!nodeOrder.has(parsed.child)) {
      nodeOrder.set(parsed.child, orderCounter++);
    }
    acceptedEdges.push({ parent: parsed.parent, child: parsed.child, edgeKey });
  }

  const adjacency = new Map();
  const nodes = new Set();
  for (const { parent, child } of acceptedEdges) {
    nodes.add(parent);
    nodes.add(child);
    if (!adjacency.has(parent)) {
      adjacency.set(parent, []);
    }
    adjacency.get(parent).push(child);
    if (!adjacency.has(child)) {
      adjacency.set(child, []);
    }
  }
  for (const parent of adjacency.keys()) {
    adjacency.get(parent).sort();
  }

  const undirected = buildUndirectedGraph(acceptedEdges);
  const components = connectedComponents(undirected, nodeOrder);
  const hierarchies = [];

  let total_trees = 0;
  let total_cycles = 0;
  let largest_tree_root = "";
  let maxDepth = -1;

  for (const componentNodes of components) {
    const componentSet = new Set(componentNodes);
    const childNodes = new Set();
    for (const { child } of acceptedEdges) {
      if (componentSet.has(child)) {
        childNodes.add(child);
      }
    }
    const possibleRoots = componentNodes.filter((node) => !childNodes.has(node));
    const root = possibleRoots.length > 0 ? possibleRoots[0] : componentNodes[0];

    const cycle = hasCycleForRoot(root, adjacency);
    if (cycle) {
      total_cycles += 1;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      continue;
    }

    const tree = buildNestedTree(root, adjacency);
    const depth = computeDepth(root, adjacency);
    total_trees += 1;
    if (depth > maxDepth || (depth === maxDepth && (largest_tree_root === "" || root < largest_tree_root))) {
      maxDepth = depth;
      largest_tree_root = root;
    }
    hierarchies.push({
      root,
      tree,
      depth
    });
  }

  return {
    user_id: identity.user_id,
    email_id: identity.email_id,
    college_roll_number: identity.college_roll_number,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  };
}

module.exports = {
  processEdges,
  isValidFormat
};
