export interface CodingExercise {
  id: string
  topic: string
  title: string
  task: string
  tip: string
  starter: string
  cases: { call: string; expected: string }[]
}

export const CODING_EXERCISES: CodingExercise[] = [
  {
    id: "sum-even",
    topic: "Loops and conditions",
    title: "Add up the even numbers",
    task: "Given an array of integers, return the sum of its even numbers. Include negative even numbers and return 0 for an empty array.",
    tip: "Trace the running total one number at a time. What should it be before you start?",
    starter: "function sumEven(numbers) {\n  // Write your solution here.\n}\n",
    cases: [
      { call: "sumEven([1, 2, -4, 6])", expected: "4" },
      { call: "sumEven([])", expected: "0" },
    ],
  },
  {
    id: "unique-in-order",
    topic: "Arrays and sets",
    title: "Keep each value once",
    task: "Given an array of integers, return a new array with duplicates removed. Keep the order in which each number first appears.",
    tip: "Walk through the example by hand. What do you need to remember when you see a number a second time?",
    starter: "function uniqueInOrder(numbers) {\n  // Write your solution here.\n}\n",
    cases: [
      { call: "uniqueInOrder([3, 1, 3, 2, 1])", expected: "[3, 1, 2]" },
      { call: "uniqueInOrder([])", expected: "[]" },
    ],
  },
  {
    id: "first-unique",
    topic: "Strings and counting",
    title: "Find the first unique letter",
    task: "Given a string of lowercase English letters, return the first letter that occurs exactly once. Return null if every letter repeats or the string is empty.",
    tip: "Check which letters appear once, then ask which of those comes first in the original string.",
    starter: "function firstUnique(text) {\n  // Write your solution here.\n}\n",
    cases: [
      { call: 'firstUnique("level")', expected: '"v"' },
      { call: 'firstUnique("aabb")', expected: "null" },
    ],
  },
]
