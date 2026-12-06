"""Scripted built-in scenario (the AI-assisted debugging demo code).

This is the one fixed code snippet the demo uses: the participant/viewer chooses a goal
(Understand My Code or Fix My Code) and works with the AI on it, rather than being handed a
task description to follow. The "assignment" field is intentionally left blank for that reason.

The scenario has exactly ONE proposal: one AI explanation plus one suggested change that fixes
the bug. The explanation has two parts:
  code_explanation - what a piece of code does (shown in the "Understand My Code" section)
  why_fails        - why the code fails (shown as the "Likely issue" in "Fix My Code")
change.why is the suggested fix's rationale, shown as "Why it works".

`kind` is researcher-only metadata and is never sent to the browser.

Explanation text may reference code as [file.py:N] or [file.py:N-M]; the frontend turns
these into links that jump to (and highlight) that code. Hunks are matched as whole lines:
`old` must appear verbatim as consecutive lines in the file and is replaced by `new`.
"""

SCENARIOS = {
    "longest_streak": {
        "id": "longest_streak",
        "title": "Longest streak of identical values",
        "assignment": "",
        "knowledge": "Intro programming course: loops, range(), indexing, conditionals, max().",
        "rules": "",
        "problem_hint": "longest_streak([3, 3, 5, 5, 5]) returns 2 instead of 3.",
        "entry": "main.py",
        "module": "streak",
        "function": "longest_streak",
        "files": {
            "streak.py": (
                "# Example for demo\n"
                "def longest_streak(values):\n"
                "    if not values:\n"
                "        return 0\n"
                "    longest = 1\n"
                "    current = 1\n"
                "    for i in range(1, len(values)):\n"
                "        if values[i] == values[i - 1]:\n"
                "            current += 1\n"
                "        else:\n"
                "            current = 0\n"
                "        longest = max(longest, current)\n"
                "    return longest\n"
            ),
            "main.py": (
                "from streak import longest_streak\n"
                "\n"
                "print(longest_streak([3, 3, 5, 5, 5]))\n"
            ),
        },
        "checks": [
            {"id": "c1", "name": "Longest streak comes second (task example)", "args": [[3, 3, 5, 5, 5]],
             "expected": 3, "investigate": "streak.py:10-11"},
            {"id": "c2", "name": "Longest streak comes first", "args": [[4, 4, 4, 1, 2]], "expected": 3},
            {"id": "c3", "name": "Streak of 2 at the end", "args": [[7, 8, 8]], "expected": 2,
             "investigate": "streak.py:10-11"},
            {"id": "c4", "name": "Empty list", "args": [[]], "expected": 0},
        ],
        "proposals": [
            {
                "id": "fix",
                "kind": "necessary",
                "summary": "The counter resets to 0 instead of 1",
                "code_refs": ["streak.py:8-9"],
                "code_explanation": (
                    "The function compares the current value with the previous value. If they match, it increases "
                    "the counter tracking the current streak."
                ),
                "refs": ["streak.py:10-11"],
                "why_fails": (
                    "When two consecutive values differ, a new streak begins with the current element. However, "
                    "the code sets current to 0, even though the new streak already contains one element. This "
                    "causes subsequent streaks to be undercounted."
                ),
                "current_behavior": "With the current code, `longest_streak([3, 3, 5, 5, 5])` returns `2`.",
                "correct_behavior": "It should return `3`.",
                "change": {
                    "why": "Changing the reset value to 1 correctly counts the first element of every new streak.",
                    "claimed_effect": "`longest_streak([3, 3, 5, 5, 5])` returns `3`.",
                    "hunks": [
                        {"id": "h1", "file": "streak.py", "label": "Reset current to 1 instead of 0",
                         "old": "            current = 0", "new": "            current = 1"},
                    ],
                },
            },
        ],
        "explain_again": (
            "Why is the streak of 5s counted as 2?\n"
            "When the loop reaches the first 5, it differs from the 3 before it, so [streak.py:11] sets current to "
            "0. The next two 5s add 1 each, so current ends at 2. The first 5 was never counted."
        ),
        "new_approach": (
            "Track current by hand.\n"
            "For [3, 3, 5, 5, 5], write down current after each iteration of [streak.py:7-12]. Then count the 5s "
            "yourself. At which iteration does current fall behind the real count?"
        ),
    },
}
