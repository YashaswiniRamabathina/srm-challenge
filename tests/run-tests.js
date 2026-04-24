const assert = require("assert");
const { processEdges } = require("../src/processor");

const identity = {
  user_id: "johndoe_17091999",
  email_id: "john.doe@college.edu",
  college_roll_number: "21CS1001"
};

function runExampleTest() {
  const data = [
    "A->B",
    "A->C",
    "B->D",
    "C->E",
    "E->F",
    "X->Y",
    "Y->Z",
    "Z->X",
    "P->Q",
    "Q->R",
    "G->H",
    "G->H",
    "G->I",
    "hello",
    "1->2",
    "A->"
  ];

  const result = processEdges(data, identity);
  assert.strictEqual(result.summary.total_trees, 3);
  assert.strictEqual(result.summary.total_cycles, 1);
  assert.strictEqual(result.summary.largest_tree_root, "A");
  assert.deepStrictEqual(result.invalid_entries, ["hello", "1->2", "A->"]);
  assert.deepStrictEqual(result.duplicate_edges, ["G->H"]);
}

function runFormatAndDuplicateTest() {
  const result = processEdges([" A->B ", "A->B", "A->B", "A->A", "AB->C", ""], identity);
  assert.deepStrictEqual(result.duplicate_edges, ["A->B"]);
  assert.deepStrictEqual(result.invalid_entries, ["A->A", "AB->C", ""]);
  assert.strictEqual(result.summary.total_trees, 1);
}

function runMultiParentTest() {
  const result = processEdges(["A->D", "B->D", "D->E"], identity);
  assert.strictEqual(result.summary.total_trees, 1);
  const hierarchy = result.hierarchies[0];
  assert.strictEqual(hierarchy.root, "A");
  assert.strictEqual(hierarchy.depth, 3);
}

function run() {
  runExampleTest();
  runFormatAndDuplicateTest();
  runMultiParentTest();
  // eslint-disable-next-line no-console
  console.log("All tests passed.");
}

run();
