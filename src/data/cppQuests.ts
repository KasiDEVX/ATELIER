import type { Quest } from './learningPath';

// Code tracing practice: these exercises do not compile or execute learner code.
export const cppQuests: Quest[] = [
  {
    "id": "cpp-01",
    "title": "Stream Initiate",
    "description": "Stream input and arithmetic. Read the complete C++17 program below and predict its standard output. Input (stdin): 3 8.\n\n```cpp\n#include <iostream>\nint main() {\n    int a, b;\n    std::cin >> a >> b;\n    std::cout << a + b << '\\n';\n    return 0;\n}\n```",
    "difficulty": "Novice",
    "xpReward": 50,
    "estimatedTime": "5 min",
    "objectives": [
      {
        "id": "cpp-01-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "Stream extraction consumes values separated by whitespace. Stream insertion writes a value.",
          "code": "std::cin >> x;\nstd::cout << x << '\\n';",
          "commonMistake": "Do not interpret the two input integers as a concatenated string."
        },
        "answer": {
          "kind": "text",
          "expected": "11",
          "explanation": "Extraction reads the two integers in order; the output expression adds them."
        }
      }
    ]
  },
  {
    "id": "cpp-02",
    "title": "String Sigil",
    "description": "Strings and indexing. Read the complete C++17 program below and predict its standard output. There is no input.\n\n```cpp\n#include <iostream>\n#include <string>\nint main() {\n    std::string s = \"forge\";\n    s[0] = 'F';\n    std::cout << s.substr(0, 3) << ' ' << s.size() << '\\n';\n    return 0;\n}\n```",
    "difficulty": "Novice",
    "xpReward": 50,
    "estimatedTime": "5 min",
    "objectives": [
      {
        "id": "cpp-02-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "String indexing starts at zero. substr(start, count) returns a new string with up to count characters.",
          "code": "std::string word = \"craft\";\nstd::string piece = word.substr(1, 2);",
          "commonMistake": "The second substr argument is a count, not an ending index."
        },
        "answer": {
          "kind": "text",
          "expected": "For 5",
          "explanation": "The character assignment changes the first letter. substr(0, 3) takes the first three characters, but does not shorten the original string."
        }
      }
    ]
  },
  {
    "id": "cpp-03",
    "title": "Vector Caravan",
    "description": "Vectors and range-based loops. Read the complete C++17 program below and predict its standard output. There is no input.\n\n```cpp\n#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> v{2, 4, 6};\n    v.push_back(8);\n    int s = 0;\n    for (int n : v) {\n        s += n;\n    }\n    std::cout << v.size() << ' ' << s << '\\n';\n    return 0;\n}\n```",
    "difficulty": "Apprentice",
    "xpReward": 75,
    "estimatedTime": "8 min",
    "objectives": [
      {
        "id": "cpp-03-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "Appending changes the number of elements. A range-based loop visits each element, including newly appended elements.",
          "code": "std::vector<int> nums{3, 5};\nnums.push_back(7);",
          "commonMistake": "size() reports element count, not allocated capacity."
        },
        "answer": {
          "kind": "text",
          "expected": "4 20",
          "explanation": "push_back appends one element; the range-based loop adds the four values."
        }
      }
    ]
  },
  {
    "id": "cpp-04",
    "title": "Reference Rune",
    "description": "Reference parameters. Read the complete C++17 program below and predict its standard output. There is no input.\n\n```cpp\n#include <iostream>\nvoid boost(int& n) {\n    n += 3;\n}\nint main() {\n    int xp = 7;\n    boost(xp);\n    std::cout << xp << '\\n';\n    return 0;\n}\n```",
    "difficulty": "Apprentice",
    "xpReward": 75,
    "estimatedTime": "8 min",
    "objectives": [
      {
        "id": "cpp-04-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "A non-const lvalue reference is an alias for an existing object, not a copy.",
          "code": "void increase(int& value) { ++value; }",
          "commonMistake": "Removing & from the parameter would pass a copy."
        },
        "answer": {
          "kind": "text",
          "expected": "10",
          "explanation": "The reference parameter aliases xp, so adding three in boost changes xp in main."
        }
      }
    ]
  },
  {
    "id": "cpp-05",
    "title": "Class Trial",
    "description": "Classes and independent instances. Read the complete C++17 program below and predict its standard output. There is no input.\n\n```cpp\n#include <iostream>\nclass Wallet {\n    int balance = 0;\npublic:\n    void earn(int n) { balance += n; }\n    int total() const { return balance; }\n};\nint main() {\n    Wallet a, b;\n    a.earn(6);\n    a.earn(2);\n    b.earn(4);\n    std::cout << a.total() << ' ' << b.total() << '\\n';\n    return 0;\n}\n```",
    "difficulty": "Apprentice",
    "xpReward": 100,
    "estimatedTime": "12 min",
    "objectives": [
      {
        "id": "cpp-05-o1",
        "description": "Enter the exact line printed to stdout (without the final newline). Preserve letter case and spaces between values.",
        "hint": {
          "explanation": "Every instance owns its non-static member variables. A const member function can read those members without changing them.",
          "code": "class Counter {\n    int count = 0;\npublic:\n    void tick() { ++count; }\n};",
          "commonMistake": "Do not combine the state of distinct objects."
        },
        "answer": {
          "kind": "text",
          "expected": "8 4",
          "explanation": "Each Wallet has a separate non-static balance. The calls add to the balance of the receiver object."
        }
      }
    ]
  }
];