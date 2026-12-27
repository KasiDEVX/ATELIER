import type { Objective, Quest } from './learningPath'

function trace(id: string, description: string, expected: string, hint: string, explanation: string): Objective {
  return {
    id, description,
    hint: { explanation: hint, code: '' },
    answer: { kind: 'text', expected, explanation },
  }
}

export const cChapterChallenge: Quest = {
  id: 'c-boss',
  title: 'The Print Studio',
  difficulty: 'Boss',
  isBossQuest: true,
  estimatedTime: '15 min',
  xpReward: 175,
  description: `Trace a print shop’s order tracker. Combine loops, arrays and pointers to work out how many prints can ship. Enter each line exactly as printed, without the final newline.

\`\`\`c
#include <stdio.h>

void accept(int order, int *total) {
    if (order > 0) *total += order;
}

int main(void) {
    int orders[] = {7, -2, 5, 3};
    int prints = 0;
    for (int i = 0; i < 4; i++) {
        accept(orders[i], &prints);
        if (i == 1) printf("%d\\n", prints);
    }
    printf("%d\\n", prints);
    printf("%d %d\\n", prints / 4, prints % 4);
    return 0;
}
\`\`\``,
  objectives: [
    trace('c-boss-o1', 'What does the first line show after the first two orders?', '7',
      'Index 1 is the second order. Check the condition in accept before changing the total.',
      'Only positive orders count. The first order adds 7 and the second is ignored.'),
    trace('c-boss-o2', 'What total does the second line show after all orders?', '15',
      'Each call receives the address of the same prints variable.',
      'The last two calls add 5 and 3 to 7, so the total is 15.'),
    trace('c-boss-o3', 'What does the third line print for full packs of four and loose prints? Separate the numbers with one space.', '3 3',
      'Integer division counts full packs. The remainder counts loose prints.',
      'Three full packs use 12 prints, leaving 3 loose prints.'),
  ],
}

export const cppChapterChallenge: Quest = {
  id: 'cpp-boss',
  title: 'The Gallery Ledger',
  difficulty: 'Boss',
  isBossQuest: true,
  estimatedTime: '15 min',
  xpReward: 175,
  description: `Audit two gallery ticket counters. Trace how a copy and a reference affect the totals. Enter each line exactly as printed, with one space between numbers.

\`\`\`cpp
#include <iostream>

class Counter {
    int tickets = 0;
public:
    void sell(int n) { tickets += n; }
    int count() const { return tickets; }
};

void group(Counter& desk) {
    desk.sell(4);
}

int main() {
    Counter east;
    east.sell(3);
    Counter west = east;
    west.sell(2);
    std::cout << east.count() << ' ' << west.count() << '\\n';
    group(east);
    std::cout << east.count() << ' ' << west.count() << '\\n';
    for (int n = 1; n <= 3; ++n) west.sell(n);
    std::cout << east.count() + west.count() << '\\n';
}
\`\`\``,
  objectives: [
    trace('cpp-boss-o1', 'What does the first line print for the east and west counters?', '3 5',
      'The copy stores the east total at the moment west is created.',
      'Both start with 3 tickets after the copy. Only west sells 2 more.'),
    trace('cpp-boss-o2', 'What does the second line print after group(east)?', '7 5',
      'Look for the ampersand on the function parameter. Which counter does it refer to?',
      'The reference changes east from 3 to 7. The west counter stays at 5.'),
    trace('cpp-boss-o3', 'What combined total appears on the third line?', '18',
      'Track the value of n on each sale, then add the east total once.',
      'The loop sells 1 + 2 + 3 tickets at west, bringing it to 11. East adds 7 for a total of 18.'),
  ],
}
