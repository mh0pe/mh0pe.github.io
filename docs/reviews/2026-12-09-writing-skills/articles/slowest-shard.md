---
title: "Test sharding in CI"
description: "Follow a four-job packing example, the actual sharding algorithm, and the membership check that keeps every test in the split."
url: https://mh0pe.github.io/blog/slowest-shard/
author: "Madison Hope Steiner"
published: 2026-11-21
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# The slowest shard is the build.

**Follow the last worker** Each letter is one test; its width is estimated duration. Assigning long tests first to the least-loaded worker shortens the longest lane in this example without dropping a test.

Why an even split of test files can leave one worker doing most of the waiting.

[ASH #965: historical duration replay and collection checks](https://github.com/awslabs/automated-security-helper/pull/965)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Automated Security Helper Developer tools

**In this article**

The last worker

At a glance

Parallel tests don't finish when the average worker is done. The last worker sets the wait.

A test run can have eight green jobs and still keep you waiting on the ninth. When I worked on test sharding in Automated Security Helper, I wanted to know how much of that wait came from the tests themselves and how much came from the way we divided them. The two problems need different fixes.

The old assignment gave each test module a stable home by hashing its name. That made it easy to reproduce a split and to absorb new modules. But it did not know what a module cost to run. Equal numbers of files looked fair on paper. They could put two slow modules in one worker and a handful of quick ones in another.

## Equal files are not equal work.

I drew the workers as lanes and the tests as blocks. If two long blocks land on the same lane, the empty space in the other lanes does not help. They cannot go back in time and pick up the work. If the test job is a gate, its finish time depends on the heaviest lane, not the mean.

Three workers run at the same time, but the first carries three long tests.

**Equal counts, uneven work.**

Each lane gets three test blocks. One lane still has much more work.

**Diagram key**

**Top lane: Worker 1**
Three long tests set the finish time.

**Lower lanes: Workers 2 and 3**
Their three tests each are shorter.

- [ASH #965: historical duration replay and collection checks](https://github.com/awslabs/automated-security-helper/pull/965)

That changed the question I asked of the planner. It didn't need to predict the next run down to the second. It had to make a better decision about where the expensive work went with the information we already had.

**Measure the wait reviewers actually see.**

1. Look at the last worker to finish
2. Separate test execution from setup
3. Ask which work could have gone elsewhere

A test plan can balance recorded execution time without accounting for runner startup, contention, or variance.

Elapsed time has more than one part as well. [CI latency has more than one clock](https://www.linkedin.com/pulse/ci-latency-has-more-than-one-clock-madison-hope-steiner-cissp-0o3wc/) separates the time a job spends waiting for a runner from the time it spends running.

## Give the heavy work a place first.

In the change I submitted, recorded durations drive a longest-first plan. The packing function sorts work by descending weight, then puts each item on the least loaded shard. Consider four jobs weighing 9, 8, 3, and 2 units. Two workers finish with 11 units each: the smaller jobs fill the gaps beside the larger ones. In ASH, a module too large to balance as one item can be split into individual tests before this function runs.

The tiles keep their letters as they change which worker runs them.

**Place the long tests first.**

The same blocks move into gentler loads across three workers.

**Same nine test pieces** ** Longest worker lane**

Follow the same blocks, A through I, as they move. Watch the longest lane shrink. The historical replay models scheduled test-seconds, not observed CI wall time or passing tests.

**Diagram key**

**Long labeled tiles: Long blocks**
One moves into each of the three lanes.

**Dashed line: Last worker**
The finish moves earlier in this example.

- [ASH #965: historical duration replay and collection checks](https://github.com/awslabs/automated-security-helper/pull/965)

**Place the next job on the lighter worker** Illustrative example

| Job weight | Chosen worker | Worker 1 total | Worker 2 total |
| --- | --- | --- | --- |
| 9 | 1 | 9 | 0 |
| 8 | 2 | 9 | 8 |
| 3 | 2 | 9 | 11 |
| 2 | 1 | 11 | 11 |

Four invented weights in example units, not ASH timings. They show the placement rule; they do not establish that this heuristic finds an optimal schedule for every input.

**The packing loop in ASH** Source excerpt

```python
def _pack(atoms: Dict[Tuple[str, str], int], count: int) -> Dict[Tuple[str, str], int]:
    heap: List[Tuple[int, int]] = [(0, index) for index in range(1, count + 1)]
    heapq.heapify(heap)
    placed: Dict[Tuple[str, str], int] = {}
    for key, weight in sorted(atoms.items(), key=lambda pair: (-pair[1], pair[0])):
        load, index = heapq.heappop(heap)
        placed[key] = index
        heapq.heappush(heap, (load + weight, index))
    return placed
```

Function excerpt at revision 7ecdf1d, with its docstring omitted. Each atom is a whole module or a test from a split module. The heap stores (current load, shard index).

- [Pinned shard planner: packing and fallback ownership](https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/utils/shard_plan.py)

On historical Python 3.12 Windows integration results, the heaviest lane in the replay went from 4,708 to 1,695 test-seconds. An even share of the recorded work would have been about 1,659. Those are modeled loads, not shorter wall-clock times measured after deployment. A replay tells me the plan is worth trying. A real run tells me whether the saved waiting survived contact with the runners.

The tie-breaks matter as much as the descending sort. Equal weights are ordered by the item's key; equally loaded shards are ordered by index. The implementation converts seconds to integer weights before packing, so separate processes given the same file agree. An unseen module keeps its crc32(path) owner. An unseen test inside a split module uses crc32(module::test id). A present but malformed timing file is a usage error, rather than an excuse for some workers to choose a different plan.

ASH's scan side has a placement problem of its own. [Designing a scanner fan-out that can be collected honestly](https://www.linkedin.com/pulse/designing-scanner-fan-out-can-collected-honestly-steiner-cissp-jlzfc/) separates who owns each piece of work from who may announce the result.

## Prove the faster plan kept the tests.

There is a straightforward way to get a faster suite that nobody wants: accidentally stop running part of it. I compared the original collection with the union collected by the new shards. The review records 7,832 integration tests and 61,601 unit tests in that check, with no dropped or duplicated tests. Matching counts alone would be too weak: one omitted test and one duplicate could cancel out. The regression fixture compares the sorted test identities, retaining duplicates, with the exact expected list.

The new layout holds the same nine test blocks as the opening layout.

**Count what made the move.**

All nine illustrated blocks are still there, once each.

**Diagram key**

**All three lanes: A through I**
The same nine identities appear once each.

**Right of longest lane: Finish line**
An estimate of the load, not a wall-clock measurement.

- [ASH #965: historical duration replay and collection checks](https://github.com/awslabs/automated-security-helper/pull/965)

**Compare identities, not only totals** Source excerpt

```python
per_shard = {i: self._collected(tmp_path, i) for i in range(1, self.COUNT + 1)}
everything = sorted(t for tests in per_shard.values() for t in tests)
expected = sorted(
    [f"suite/test_big.py::test_case_{i}" for i in range(6)]
    + ["suite/test_big.py::test_added_after_the_timings"]
    + [
        f"suite/{name}::test_one"
        for name in ("test_a.py", "test_b.py", "test_c.py", "test_unseen.py")
    ]
)
assert everything == expected, per_shard
```

Excerpt from the collection regression test at 7ecdf1d; enclosing setup and indentation omitted. The fixture includes both a new test in a split module and an unseen module. Collection establishes membership; execution outcomes require a separate run.

- [Pinned regression: each test belongs to exactly one shard](https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/unit/test_shard_plan.py#L480-L499)

I would keep the assignment and its proof apart. Show that balancing reduces the modeled peak. Separately show that every test still has exactly one home. If one check fails, you can tell whether you lost the time savings or the meaning of the gate.

If you have already added workers and the suite still feels slow, what does the last worker know about your tests that the scheduler doesn't?

Running shards in parallel also makes the suite [a small concurrent system](https://www.linkedin.com/pulse/test-harness-small-concurrent-system-madison-hope-steiner-cissp-mwl7f/) with deadlines, processes and cleanup of its own, which I wrote about on LinkedIn.

**For a closer technical look**

- Reported seconds are a replay of historical durations, not a post-merge benchmark or isolated Linux result.
- The counts describe a collect-only comparison. They are not claims about test pass rates.

## What I take from it

Balance the time people wait, then prove that every test still runs exactly once.

## Code and further reading

- [ASH #965: historical duration replay and collection checks](https://github.com/awslabs/automated-security-helper/pull/965)
- [Pinned shard planner: packing and fallback ownership](https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/utils/shard_plan.py)
- [Pinned regression: each test belongs to exactly one shard](https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/unit/test_shard_plan.py#L480-L499)

Covers work from November 2026 Posted November 21, 2026 Updated December 9, 2026

Also on

- [DEV](https://dev.to/mh0pe/test-sharding-in-ci-1bh5)
- [Hashnode](https://mh0pe.hashnode.dev/slowest-shard)
- In editorial review at HackerNoon
- [daily.dev](https://daily.dev/posts/a1kkz90o1)

- [Build performance](https://mh0pe.github.io/blog/?tag=Build%20performance#topic-developer-tools)
- [CI](https://mh0pe.github.io/blog/?tag=CI#topic-developer-tools)
- [Verification](https://mh0pe.github.io/blog/?tag=Verification#topic-developer-tools)

[See the work behind Automated Security Helper](https://mh0pe.github.io/work/automated-security-helper/)

## Read next.

Infrastructure

### [Support is a matrix, not a version number.](https://mh0pe.github.io/blog/support-is-a-matrix/)

What I learned making Rust bindings reflect both the SDK someone installs and the chip they build for.
