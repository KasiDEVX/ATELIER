import type { Quest } from './learningPath';

// Code tracing practice: these exercises do not compile or execute learner code.
export const cQuests: Quest[] = [
  {
    "id": "c-01",
    "title": "First Forge",
    "description": "Integer arithmetic. Read the complete C17 program below and predict its standard output. There is no input.\n\n```c\n#include <stdio.h>\nint main(void) {\n    int a = 7, b = 3;\n    printf(\"%d %d\\n\", a / b, a % b);\n    return 0;\n}\n```",
    "difficulty": "Novice",
    "xpReward": 50,
    "estimatedTime": "5 min",
    "objectives": [
      {
        "id": "c-01-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "/ is integer division when both operands are integers, and % returns the remainder.",
          "code": "int q = 10 / 4;\nint r = 10 % 4;",
          "commonMistake": "Do not treat integer division as floating-point division."
        },
        "answer": {
          "kind": "text",
          "expected": "2 1",
          "explanation": "Integer division discards the fractional part; remainder is what remains after the quotient times the divisor."
        }
      }
    ]
  },
  {
    "id": "c-02",
    "title": "The Branch Gate",
    "description": "Conditionals and parity. Read the complete C17 program below and predict its standard output. Input (stdin): -3.\n\n```c\n#include <stdio.h>\nint main(void) {\n    int n;\n    scanf(\"%d\", &n);\n    printf(\"%s\\n\", n % 2 == 0 ? \"even\" : \"odd\");\n    return 0;\n}\n```",
    "difficulty": "Novice",
    "xpReward": 50,
    "estimatedTime": "5 min",
    "objectives": [
      {
        "id": "c-02-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "The conditional operator selects one expression according to whether its condition is true.",
          "code": "condition ? value_if_true : value_if_false",
          "commonMistake": "Do not assume the remainder of every odd integer modulo 2 is positive."
        },
        "answer": {
          "kind": "text",
          "expected": "odd",
          "explanation": "A number is even exactly when its remainder modulo 2 is zero. A negative odd number still fails this test."
        }
      }
    ]
  },
  {
    "id": "c-03",
    "title": "Loop Smith",
    "description": "Loops and accumulation. Read the complete C17 program below and predict its standard output. There is no input.\n\n```c\n#include <stdio.h>\nint main(void) {\n    int s = 0;\n    for (int i = 1; i <= 5; i += 2) {\n        s += i;\n    }\n    printf(\"%d\\n\", s);\n    return 0;\n}\n```",
    "difficulty": "Apprentice",
    "xpReward": 75,
    "estimatedTime": "8 min",
    "objectives": [
      {
        "id": "c-03-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "Trace the loop variable and running sum after each iteration; the update advances by two.",
          "code": "for (int i = 0; i < limit; i += step) { /* ... */ }",
          "commonMistake": "The update expression runs after the loop body."
        },
        "answer": {
          "kind": "text",
          "expected": "9",
          "explanation": "The loop visits 1, 3, and 5; their sum is 9."
        }
      }
    ]
  },
  {
    "id": "c-04",
    "title": "Array Hunter",
    "description": "Array traversal. Read the complete C17 program below and predict its standard output. There is no input.\n\n```c\n#include <stdio.h>\nint main(void) {\n    int a[] = {-4, -2, -7};\n    int m = a[0];\n    for (int i = 1; i < 3; i++) {\n        if (a[i] > m) {\n            m = a[i];\n        }\n    }\n    printf(\"%d\\n\", m);\n    return 0;\n}\n```",
    "difficulty": "Apprentice",
    "xpReward": 75,
    "estimatedTime": "8 min",
    "objectives": [
      {
        "id": "c-04-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "Start a running maximum with an actual array element. Compare signed values normally.",
          "code": "int best = values[0]; // compare remaining elements",
          "commonMistake": "Starting with zero would fail for an all-negative array."
        },
        "answer": {
          "kind": "text",
          "expected": "-2",
          "explanation": "The first array element is the initial maximum. The second element replaces it; the last is smaller."
        }
      }
    ]
  },
  {
    "id": "c-05",
    "title": "Pointer Trial",
    "description": "Pointers and function calls. Read the complete C17 program below and predict its standard output. There is no input.\n\n```c\n#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\nint main(void) {\n    int x = 4, y = 9;\n    swap(&x, &y);\n    printf(\"%d %d\\n\", x, y);\n    return 0;\n}\n```",
    "difficulty": "Apprentice",
    "xpReward": 100,
    "estimatedTime": "12 min",
    "objectives": [
      {
        "id": "c-05-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "The & operator yields an address; dereferencing a valid pointer accesses the pointed-to object.",
          "code": "int value = 12;\nint *p = &value;\n*p = 20;",
          "commonMistake": "Assigning to a pointer itself is different from assigning through it."
        },
        "answer": {
          "kind": "text",
          "expected": "9 4",
          "explanation": "The pointers refer to the original variables, and assignments through them exchange their stored values."
        }
      }
    ]
  }
];