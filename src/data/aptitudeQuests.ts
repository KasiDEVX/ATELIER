import type { Quest } from './learningPath';

// Released objective IDs and canonical fields are preserved. Array order is curricular.
export const aptitudeQuests: Quest[] = [
  {
    "id": "apt-01",
    "title": "Ledger of Ratios",
    "description": "Build interview-ready number sense with ratios, discounts and percentage change. Solve all ten problems.",
    "difficulty": "Novice",
    "xpReward": 40,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-01-o1",
        "description": "An item is marked at INR 800 and is discounted by 15%. What is its selling price?",
        "hint": {
          "explanation": "Convert the discount percentage to a decimal and subtract the discount from the marked price.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "INR 680",
          "choices": [
            "INR 720",
            "INR 785",
            "INR 920",
            "INR 680"
          ],
          "explanation": "The discount is 800 × 0.15 = 120. The selling price is 800 − 120 = INR 680."
        }
      },
      {
        "id": "apt-01-o2",
        "description": "The ratio of QA staff to developers is 2:5. If there are 28 people in total, how many are developers?",
        "hint": {
          "explanation": "Add the ratio parts to find the total parts, then determine the value of one part.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "20",
          "choices": [
            "8",
            "14",
            "24",
            "20"
          ],
          "explanation": "Seven equal ratio parts make 28 people, so each part represents four people. Developers occupy five parts: 5 × 4 = 20."
        }
      },
      {
        "id": "apt-01-o3",
        "description": "A system's processing capacity increases from 40 to 52 jobs per hour. What is the percentage increase?",
        "hint": {
          "explanation": "A percentage change is measured relative to the original value, not the new value.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "30%",
          "choices": [
            "30%",
            "12%",
            "23%",
            "40%"
          ],
          "explanation": "The increase is 52 − 40 = 12. Divide by the original value: 12 ÷ 40 × 100 = 30%."
        }
      },
      {
        "id": "apt-01-o4",
        "description": "A laptop accessory costs INR 750. It is sold at a profit of 20% of cost, with no other expenses. What is the selling price?",
        "hint": {
          "explanation": "Calculate profit using the cost price, then add it to cost.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "INR 900",
          "choices": [
            "INR 600",
            "INR 850",
            "INR 900",
            "INR 937.50"
          ],
          "explanation": "Profit = 750 x 20/100 = 150. Selling price = 750 + 150 = INR 900."
        }
      },
      {
        "id": "apt-01-o5",
        "description": "The average of four test scores is 72. Three scores are 65, 70 and 75. What is the fourth score?",
        "hint": {
          "explanation": "Use the average to recover the total before subtracting known values.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "78",
          "choices": [
            "72",
            "78",
            "75",
            "80"
          ],
          "explanation": "The total is 4 x 72 = 288. The known scores sum to 210, so the missing score is 78."
        }
      },
      {
        "id": "apt-01-o6",
        "description": "A class has 200 students, of whom 50 are volunteers. What percentage volunteer?",
        "answer": {
          "kind": "choice",
          "choices": [
            "23%",
            "27%",
            "25%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "Share% = part ÷ whole × 100. Calculation: 100 × 50 ÷ 200 = 25%."
        },
        "hint": {
          "explanation": "Use the full class as denominator.",
          "code": ""
        }
      },
      {
        "id": "apt-01-o7",
        "description": "Two teams are in ratio 3:5 and contain 48 people altogether. How many more are in the larger team?",
        "answer": {
          "kind": "choice",
          "choices": [
            "10",
            "14",
            "16",
            "12"
          ],
          "expected": "12",
          "explanation": "Difference = total × difference of parts ÷ total parts. Calculation: 48 × (5-3) ÷ (3+5) = 12."
        },
        "hint": {
          "explanation": "Find one part then multiply by part difference.",
          "code": ""
        }
      },
      {
        "id": "apt-01-o8",
        "description": "A sale price is INR 800 after 20% off. Find marked price.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 1,000",
            "INR 900",
            "INR 1,100",
            "INR 1,200"
          ],
          "expected": "INR 1,000",
          "explanation": "Marked price = sale price ÷ retained fraction. Calculation: 800 ÷ (1-20 ÷ 100) = INR 1,000."
        },
        "hint": {
          "explanation": "Recover the original base.",
          "code": ""
        }
      },
      {
        "id": "apt-01-o9",
        "description": "A shopper has INR 400 and saves INR 80. What percentage is saved?",
        "answer": {
          "kind": "choice",
          "choices": [
            "18%",
            "20%",
            "22%",
            "24%"
          ],
          "expected": "20%",
          "explanation": "Savings% = saved ÷ original × 100. Calculation: 100 × 80 ÷ 400 = 20%."
        },
        "hint": {
          "explanation": "Compare against original amount.",
          "code": ""
        }
      },
      {
        "id": "apt-01-o10",
        "description": "Find the average of 12, 18, 24.",
        "answer": {
          "kind": "choice",
          "choices": [
            "16",
            "20",
            "18",
            "22"
          ],
          "expected": "18",
          "explanation": "Average = total ÷ count. Calculation: (12+18+24) ÷ 3 = 18."
        },
        "hint": {
          "explanation": "Pair the outer values around the middle.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-09",
    "title": "Numbercraft",
    "difficulty": "Novice",
    "description": "Divisibility, factors, remainders and place value.",
    "xpReward": 40,
    "estimatedTime": "12 min",
    "objectives": [
      {
        "id": "apt-09-o1",
        "description": "What is the integer quotient of 24 divided by 6?",
        "answer": {
          "kind": "choice",
          "choices": [
            "3",
            "4",
            "5",
            "6"
          ],
          "expected": "4",
          "explanation": "Quotient = dividend ÷ divisor. Calculation: 24 ÷ 6 = 4."
        },
        "hint": {
          "explanation": "Use the multiplication table to reverse division.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o2",
        "description": "What is the remainder when 53 is divided by 5?",
        "answer": {
          "kind": "choice",
          "choices": [
            "0",
            "1",
            "3",
            "2"
          ],
          "expected": "3",
          "explanation": "Remainder = dividend − divisor × floor(dividend/divisor). Calculation: 53 mod 5 = 3."
        },
        "hint": {
          "explanation": "Find the largest multiple not exceeding the dividend.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o3",
        "description": "Find the greatest common divisor of 32 and 48.",
        "answer": {
          "kind": "choice",
          "choices": [
            "14",
            "18",
            "20",
            "16"
          ],
          "expected": "16",
          "explanation": "GCD = largest common factor. Calculation: gcd(32,48) = 16."
        },
        "hint": {
          "explanation": "Factor both numbers and retain shared prime powers.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o4",
        "description": "Find the least common multiple of 12 and 27.",
        "answer": {
          "kind": "choice",
          "choices": [
            "108",
            "98",
            "118",
            "128"
          ],
          "expected": "108",
          "explanation": "LCM = product ÷ GCD. Calculation: 12 × 27 ÷ gcd(12,27) = 108."
        },
        "hint": {
          "explanation": "Cancel the common factor before multiplying.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o5",
        "description": "How many positive integers up to and including 50 are divisible by 4?",
        "answer": {
          "kind": "choice",
          "choices": [
            "10",
            "12",
            "14",
            "16"
          ],
          "expected": "12",
          "explanation": "Count = floor(limit ÷ divisor). Calculation: floor(50 ÷ 4) = 12."
        },
        "hint": {
          "explanation": "Ignore any incomplete final multiple.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o6",
        "description": "What is the value contributed by the tens digit of 327?",
        "answer": {
          "kind": "choice",
          "choices": [
            "18",
            "22",
            "20",
            "24"
          ],
          "expected": "20",
          "explanation": "Tens contribution = tens digit × 10. Calculation: floor(327 ÷ 10) mod 10 × 10 = 20."
        },
        "hint": {
          "explanation": "Read the second digit from the right.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o7",
        "description": "Three consecutive positive integers sum to 27. What is the middle integer?",
        "answer": {
          "kind": "choice",
          "choices": [
            "8",
            "10",
            "11",
            "9"
          ],
          "expected": "9",
          "explanation": "Middle = sum ÷ count. Calculation: 27 ÷ 3 = 9."
        },
        "hint": {
          "explanation": "Consecutive terms are symmetric around their middle.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o8",
        "description": "What is the positive square root of 169?",
        "answer": {
          "kind": "choice",
          "choices": [
            "13",
            "11",
            "15",
            "17"
          ],
          "expected": "13",
          "explanation": "Square root reverses squaring. Calculation: √(169) = 13."
        },
        "hint": {
          "explanation": "Test nearby squares using (x+1)² = x²+2x+1.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o9",
        "description": "What is the remainder when the square of 15 is divided by 7?",
        "answer": {
          "kind": "choice",
          "choices": [
            "0",
            "1",
            "2",
            "3"
          ],
          "expected": "1",
          "explanation": "Remainder of square = (a mod b)² mod b. Calculation: 15 × 15 mod 7 = 1."
        },
        "hint": {
          "explanation": "Reduce the base before squaring.",
          "code": ""
        }
      },
      {
        "id": "apt-09-o10",
        "description": "How many integers from 12 through 47, inclusive, are multiples of 3?",
        "answer": {
          "kind": "choice",
          "choices": [
            "10",
            "14",
            "12",
            "16"
          ],
          "expected": "12",
          "explanation": "Count = floor(upper/divisor) − floor((lower−1)/divisor). Calculation: floor(47 ÷ 3)-floor((12-1) ÷ 3) = 12."
        },
        "hint": {
          "explanation": "Subtract the count before the lower bound.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-10",
    "title": "Fraction Foundry",
    "difficulty": "Novice",
    "description": "Fractions, simplification and arithmetic fluency.",
    "xpReward": 40,
    "estimatedTime": "12 min",
    "objectives": [
      {
        "id": "apt-10-o1",
        "description": "What is 3/8 of 80?",
        "answer": {
          "kind": "choice",
          "choices": [
            "27",
            "33",
            "30",
            "36"
          ],
          "expected": "30",
          "explanation": "Fraction of quantity = numerator × quantity ÷ denominator. Calculation: 3 × 80 ÷ 8 = 30."
        },
        "hint": {
          "explanation": "Divide first to keep numbers small.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o2",
        "description": "Calculate 12 × 0.5.",
        "answer": {
          "kind": "choice",
          "choices": [
            "5",
            "7",
            "8",
            "6"
          ],
          "expected": "6",
          "explanation": "Multiply by the decimal factor. Calculation: 12 × 0.5 = 6."
        },
        "hint": {
          "explanation": "Multiplying by one half is halving.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o3",
        "description": "Evaluate 10 + 3 × 6.",
        "answer": {
          "kind": "choice",
          "choices": [
            "28",
            "26",
            "30",
            "32"
          ],
          "expected": "28",
          "explanation": "Multiply before adding. Calculation: 10+3 × 6 = 28."
        },
        "hint": {
          "explanation": "Compute the product first.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o4",
        "description": "Evaluate 20 squared minus 18 squared.",
        "answer": {
          "kind": "choice",
          "choices": [
            "69",
            "76",
            "83",
            "90"
          ],
          "expected": "76",
          "explanation": "x² − y² = (x−y)(x+y). Calculation: 20 × 20-18 × 18 = 76."
        },
        "hint": {
          "explanation": "Multiply the difference by the sum.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o5",
        "description": "Calculate 1/4 + 1/8. Express as a percentage, rounded to two decimal places.",
        "answer": {
          "kind": "choice",
          "choices": [
            "34.5%",
            "40.5%",
            "37.5%",
            "43.5%"
          ],
          "expected": "37.5%",
          "explanation": "Add fractions using common denominators and multiply by 100. Calculation: round((1 ÷ 4+1 ÷ 8) × 10000) ÷ 100 = 37.5%."
        },
        "hint": {
          "explanation": "The larger denominator is twice the smaller one.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o6",
        "description": "Evaluate 15 − (6 + 4).",
        "answer": {
          "kind": "choice",
          "choices": [
            "4",
            "6",
            "7",
            "5"
          ],
          "expected": "5",
          "explanation": "Simplify parentheses first. Calculation: 15-6-4 = 5."
        },
        "hint": {
          "explanation": "Subtract the sum rather than subtracting just the first term.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o7",
        "description": "Calculate the cube of 4.",
        "answer": {
          "kind": "choice",
          "choices": [
            "64",
            "58",
            "70",
            "76"
          ],
          "expected": "64",
          "explanation": "Cube = base × base × base. Calculation: 4^3 = 64."
        },
        "hint": {
          "explanation": "Square first, then multiply by the base.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o8",
        "description": "A jar has 16 beads. After removing 4, how many remain?",
        "answer": {
          "kind": "choice",
          "choices": [
            "10",
            "12",
            "14",
            "16"
          ],
          "expected": "12",
          "explanation": "Remaining = original − removed. Calculation: 16-4 = 12."
        },
        "hint": {
          "explanation": "Subtract the removed count.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o9",
        "description": "If 5 identical boxes contain 20 items, how many items are in 7 boxes?",
        "answer": {
          "kind": "choice",
          "choices": [
            "26",
            "30",
            "28",
            "32"
          ],
          "expected": "28",
          "explanation": "Items = total per box × new box count. Calculation: 20 × 7 ÷ 5 = 28."
        },
        "hint": {
          "explanation": "Find items per box first.",
          "code": ""
        }
      },
      {
        "id": "apt-10-o10",
        "description": "Calculate 15 ÷ 1.5.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8",
            "12",
            "14",
            "10"
          ],
          "expected": "10",
          "explanation": "Scale numerator and divisor by the same factor. Calculation: 15 ÷ 1.5 = 10."
        },
        "hint": {
          "explanation": "Multiply both by ten to remove the decimal.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-11",
    "title": "Percentage Matrix",
    "difficulty": "Novice",
    "description": "Percentage bases, proportional allocation and comparisons.",
    "xpReward": 40,
    "estimatedTime": "12 min",
    "objectives": [
      {
        "id": "apt-11-o1",
        "description": "What is 15% of 200?",
        "answer": {
          "kind": "choice",
          "choices": [
            "27",
            "33",
            "36",
            "30"
          ],
          "expected": "30",
          "explanation": "Part = percent × whole ÷ 100. Calculation: 15 × 200 ÷ 100 = 30."
        },
        "hint": {
          "explanation": "Find one percent first.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o2",
        "description": "If 20% of a number is 160, what is the original number?",
        "answer": {
          "kind": "choice",
          "choices": [
            "800",
            "720",
            "880",
            "960"
          ],
          "expected": "800",
          "explanation": "Whole = part × 100 ÷ percent. Calculation: 100 × 160 ÷ 20 = 800."
        },
        "hint": {
          "explanation": "Recover the value of one percent.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o3",
        "description": "A count falls from 100 to 80. What percentage of the original count was lost? Round to two decimal places.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18%",
            "20%",
            "22%",
            "24%"
          ],
          "expected": "20%",
          "explanation": "Loss% = loss/original × 100. Calculation: round(10000 × (100-80) ÷ 100) ÷ 100 = 20%."
        },
        "hint": {
          "explanation": "Subtract new from original first.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o4",
        "description": "Divide 84 units between A and B in the ratio 2:5. How many does A receive?",
        "answer": {
          "kind": "choice",
          "choices": [
            "22",
            "26",
            "24",
            "28"
          ],
          "expected": "24",
          "explanation": "A share = total × A parts ÷ total parts. Calculation: 84 × 2 ÷ (2+5) = 24."
        },
        "hint": {
          "explanation": "Find the value of one ratio part.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o5",
        "description": "Complete 3:6 = 15:x. Find x.",
        "answer": {
          "kind": "choice",
          "choices": [
            "27",
            "33",
            "36",
            "30"
          ],
          "expected": "30",
          "explanation": "Cross multiply the two ratios. Calculation: 6 × 15 ÷ 3 = 30."
        },
        "hint": {
          "explanation": "The numerator was scaled by the same factor as the denominator.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o6",
        "description": "If 6 notebooks cost INR 18, what is the cost of 5 notebooks at the same rate?",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 15",
            "INR 13",
            "INR 17",
            "INR 19"
          ],
          "expected": "INR 15",
          "explanation": "Cost = unit price × count. Calculation: 18 × 5 ÷ 6 = INR 15."
        },
        "hint": {
          "explanation": "Find the cost per notebook.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o7",
        "description": "If 4 equally productive workers finish a job in 18 days, how many days do 8 workers need?",
        "answer": {
          "kind": "choice",
          "choices": [
            "8 days",
            "9 days",
            "10 days",
            "11 days"
          ],
          "expected": "9 days",
          "explanation": "Worker-days = workers × days. Calculation: 4 × 18 ÷ 8 = 9 days."
        },
        "hint": {
          "explanation": "Doubling workers halves time.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o8",
        "description": "A salary of INR 250 is what percentage higher than INR 200?",
        "answer": {
          "kind": "choice",
          "choices": [
            "23%",
            "27%",
            "25%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "Increase% = difference ÷ smaller salary × 100. Calculation: 100 × (250-200) ÷ 200 = 25%."
        },
        "hint": {
          "explanation": "Use the comparison salary as the base.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o9",
        "description": "A pass rate changes from 40% to 52%. What is the rise in percentage points?",
        "answer": {
          "kind": "choice",
          "choices": [
            "10 points",
            "14 points",
            "16 points",
            "12 points"
          ],
          "expected": "12 points",
          "explanation": "Percentage point change = new − old. Calculation: 52-40 = 12 points."
        },
        "hint": {
          "explanation": "Subtract the two rates directly.",
          "code": ""
        }
      },
      {
        "id": "apt-11-o10",
        "description": "A stock count of 1000 rises by 20% and then falls by 10%. What is the final count?",
        "answer": {
          "kind": "choice",
          "choices": [
            "1080",
            "972",
            "1188",
            "1296"
          ],
          "expected": "1080",
          "explanation": "Multiply the successive change factors. Calculation: 1000 × (1+20 ÷ 100) × (1-10 ÷ 100) = 1080."
        },
        "hint": {
          "explanation": "Apply the second change to the updated amount.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-12",
    "title": "Mean and Age Archive",
    "difficulty": "Novice",
    "description": "Averages, combined totals and age equations.",
    "xpReward": 40,
    "estimatedTime": "12 min",
    "objectives": [
      {
        "id": "apt-12-o1",
        "description": "What is the mean of 10, 14 and 18?",
        "answer": {
          "kind": "choice",
          "choices": [
            "14",
            "12",
            "16",
            "18"
          ],
          "expected": "14",
          "explanation": "Mean = total ÷ count. Calculation: (10+14+18) ÷ 3 = 14."
        },
        "hint": {
          "explanation": "The middle term of equally spaced values is the mean.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o2",
        "description": "Three scores average 20. Two are 16 and 21. Find the third.",
        "answer": {
          "kind": "choice",
          "choices": [
            "21",
            "23",
            "25",
            "27"
          ],
          "expected": "23",
          "explanation": "Missing = total − known sum. Calculation: 3 × 20-16-21 = 23."
        },
        "hint": {
          "explanation": "Recover the total from the mean.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o3",
        "description": "Five readings average 22. One reading of 26 is removed. What is the mean of the remaining four?",
        "answer": {
          "kind": "choice",
          "choices": [
            "19",
            "23",
            "21",
            "25"
          ],
          "expected": "21",
          "explanation": "New mean = remaining total ÷ remaining count. Calculation: (5 × 22-26) ÷ 4 = 21."
        },
        "hint": {
          "explanation": "Subtract the removed value from total first.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o4",
        "description": "Four scores average 30. Add a score of 35. Find the new mean.",
        "answer": {
          "kind": "choice",
          "choices": [
            "28",
            "34",
            "37",
            "31"
          ],
          "expected": "31",
          "explanation": "New mean = combined total ÷ new count. Calculation: (4 × 30+35) ÷ 5 = 31."
        },
        "hint": {
          "explanation": "Treat the new score as another observation.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o5",
        "description": "A group of 4 students averages 50; another group of 6 averages 60. Find the combined mean.",
        "answer": {
          "kind": "choice",
          "choices": [
            "56",
            "51",
            "61",
            "66"
          ],
          "expected": "56",
          "explanation": "Weighted mean = sum of group totals ÷ total people. Calculation: (4 × 50+6 × 60) ÷ (4+6) = 56."
        },
        "hint": {
          "explanation": "Multiply each mean by its group size.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o6",
        "description": "Two siblings are 15 and 23 years old. What will their age difference be in 5 years?",
        "answer": {
          "kind": "choice",
          "choices": [
            "7 years",
            "8 years",
            "9 years",
            "10 years"
          ],
          "expected": "8 years",
          "explanation": "Age difference remains constant. Calculation: 23-15 = 8 years."
        },
        "hint": {
          "explanation": "Adding equal years does not change a difference.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o7",
        "description": "The sum of two ages is 35 years now. What will it be in 6 years?",
        "answer": {
          "kind": "choice",
          "choices": [
            "43 years",
            "51 years",
            "47 years",
            "55 years"
          ],
          "expected": "47 years",
          "explanation": "Future total = current total + people × years. Calculation: 35+2 × 6 = 47 years."
        },
        "hint": {
          "explanation": "Both people age by the same number of years.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o8",
        "description": "Two ages are in ratio 3:5; their sum is 32 years. Find the older age.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18 years",
            "22 years",
            "24 years",
            "20 years"
          ],
          "expected": "20 years",
          "explanation": "Older age = total × older parts ÷ total parts. Calculation: 5 × 32 ÷ (3+5) = 20 years."
        },
        "hint": {
          "explanation": "Find the common ratio multiplier.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o9",
        "description": "A person is 22 years old. What was their age 4 years ago?",
        "answer": {
          "kind": "choice",
          "choices": [
            "18 years",
            "16 years",
            "20 years",
            "22 years"
          ],
          "expected": "18 years",
          "explanation": "Past age = current age − years elapsed. Calculation: 22-4 = 18 years."
        },
        "hint": {
          "explanation": "Move backward along the timeline.",
          "code": ""
        }
      },
      {
        "id": "apt-12-o10",
        "description": "The mean of five scores is 40. Replace 35 with 55. What is the new mean?",
        "answer": {
          "kind": "choice",
          "choices": [
            "40",
            "44",
            "48",
            "52"
          ],
          "expected": "44",
          "explanation": "New mean = old mean + (new value−old value)/count. Calculation: 40+(55-35) ÷ 5 = 44."
        },
        "hint": {
          "explanation": "Only the replaced score changes the total.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-02",
    "title": "The Timekeeper",
    "description": "Work with rates, travel speed and weighted means without confusing totals with averages.",
    "difficulty": "Apprentice",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-02-o1",
        "description": "Worker A completes a job alone in 6 hours and worker B completes it alone in 3 hours. If they work together at constant independent rates, how long will one job take?",
        "hint": {
          "explanation": "Convert each completion time into a fraction of a job per hour before combining rates.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "2 hours",
          "choices": [
            "3 hours",
            "4.5 hours",
            "9 hours",
            "2 hours"
          ],
          "explanation": "Together they complete 1/6 + 1/3 = 1/2 of a job per hour, so one full job takes 2 hours."
        }
      },
      {
        "id": "apt-02-o2",
        "description": "A bus travels 150 km in 2.5 hours, including stops. What is its average speed for the entire trip?",
        "hint": {
          "explanation": "Use the total elapsed time, not the moving time alone.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "60 km/h",
          "choices": [
            "50 km/h",
            "65 km/h",
            "60 km/h",
            "75 km/h"
          ],
          "explanation": "Average speed is total distance divided by total elapsed time: 150 ÷ 2.5 = 60 km/h."
        }
      },
      {
        "id": "apt-02-o3",
        "description": "Three candidates average 60 marks and two other candidates average 85 marks. What is the mean of all five marks?",
        "hint": {
          "explanation": "Recover the total of each group before finding the overall mean.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "70",
          "choices": [
            "65",
            "70",
            "72.5",
            "75"
          ],
          "explanation": "The combined total is 3 × 60 + 2 × 85 = 350. Divide by five candidates: 350 ÷ 5 = 70."
        }
      },
      {
        "id": "apt-02-o4",
        "description": "A driver travels 60 km at 60 km/h, then returns 60 km at 40 km/h. Ignoring stops, what is the average speed for the round trip?",
        "hint": {
          "explanation": "The two legs have equal distance, not equal duration.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "48 km/h",
          "choices": [
            "48 km/h",
            "45 km/h",
            "50 km/h",
            "52 km/h"
          ],
          "explanation": "The outward leg takes 1 hour; the return takes 1.5 hours. Average speed = 120/2.5 = 48 km/h."
        }
      },
      {
        "id": "apt-02-o5",
        "description": "An inlet fills an empty tank in 4 hours. An outlet empties a full tank in 12 hours. If both operate at constant rates from an empty tank, how long does filling take?",
        "hint": {
          "explanation": "Treat the outlet rate as negative.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "6 hours",
          "choices": [
            "3 hours",
            "8 hours",
            "16 hours",
            "6 hours"
          ],
          "explanation": "Net filling rate = 1/4 - 1/12 = 1/6 tank per hour. The tank fills in 6 hours."
        }
      },
      {
        "id": "apt-02-o6",
        "description": "A developer processes 12 tickets per hour for 4 hours. Find total processed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "44",
            "52",
            "56",
            "48"
          ],
          "expected": "48",
          "explanation": "Work = rate × time. Calculation: 12 × 4 = 48."
        },
        "hint": {
          "explanation": "Multiply in matching units.",
          "code": ""
        }
      },
      {
        "id": "apt-02-o7",
        "description": "A vehicle travels 120 km in 2 moving hours and rests 1 hour. Find whole-trip average speed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "40 km/h",
            "36 km/h",
            "44 km/h",
            "48 km/h"
          ],
          "expected": "40 km/h",
          "explanation": "Average speed = total distance ÷ total elapsed time. Calculation: 120 ÷ (2+1) = 40 km/h."
        },
        "hint": {
          "explanation": "Include rest time.",
          "code": ""
        }
      },
      {
        "id": "apt-02-o8",
        "description": "A printer produces 40 pages/hour; another produces 80. How many pages combined in one hour?",
        "answer": {
          "kind": "choice",
          "choices": [
            "108",
            "120",
            "132",
            "144"
          ],
          "expected": "120",
          "explanation": "Combined rate = sum of rates. Calculation: 40+80 = 120."
        },
        "hint": {
          "explanation": "Add both hourly outputs.",
          "code": ""
        }
      },
      {
        "id": "apt-02-o9",
        "description": "A train moves at 15 m/s for 8 seconds. Find distance.",
        "answer": {
          "kind": "choice",
          "choices": [
            "108 m",
            "132 m",
            "120 m",
            "144 m"
          ],
          "expected": "120 m",
          "explanation": "Distance = speed × time. Calculation: 15 × 8 = 120 m."
        },
        "hint": {
          "explanation": "Use metres and seconds.",
          "code": ""
        }
      },
      {
        "id": "apt-02-o10",
        "description": "A job takes 30 hours at constant rate. After 6 hours, what percentage is done? Round to two decimals.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18%",
            "22%",
            "24%",
            "20%"
          ],
          "expected": "20%",
          "explanation": "Completion% = elapsed ÷ total × 100. Calculation: round(10000 × 6 ÷ 30) ÷ 100 = 20%."
        },
        "hint": {
          "explanation": "Compute the elapsed fraction first.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-13",
    "title": "Merchant’s Ledger",
    "difficulty": "Apprentice",
    "description": "Profit, discounts, simple and compound interest.",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-13-o1",
        "description": "An item bought for INR 400 sells for INR 500. What is the profit percentage?",
        "answer": {
          "kind": "choice",
          "choices": [
            "23%",
            "25%",
            "27%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "Profit% = profit ÷ cost × 100. Calculation: 100 × (500-400) ÷ 400 = 25%."
        },
        "hint": {
          "explanation": "Use cost, not selling price.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o2",
        "description": "An item costs INR 500 and sells for INR 400. Find the loss percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18%",
            "22%",
            "20%",
            "24%"
          ],
          "expected": "20%",
          "explanation": "Loss% = loss ÷ cost × 100. Calculation: 100 × (500-400) ÷ 500 = 20%."
        },
        "hint": {
          "explanation": "Subtract selling price from cost.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o3",
        "description": "A product sold for INR 1120 yields 12% profit. Find its cost price.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 900",
            "INR 1,100",
            "INR 1,200",
            "INR 1,000"
          ],
          "expected": "INR 1,000",
          "explanation": "Cost = selling price ÷ profit multiplier. Calculation: 100 × 1120 ÷ (100+12) = INR 1,000."
        },
        "hint": {
          "explanation": "Divide by the factor above one.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o4",
        "description": "An item costing INR 1000 is marked up by 40% and discounted by 25%. Find selling price.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 1,050",
            "INR 945",
            "INR 1,155",
            "INR 1,260"
          ],
          "expected": "INR 1,050",
          "explanation": "Selling price = cost × markup factor × discount factor. Calculation: 1000 × (1+40 ÷ 100) × (1-25 ÷ 100) = INR 1,050."
        },
        "hint": {
          "explanation": "Apply the discount to marked price.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o5",
        "description": "A shop targets INR 1150 after giving 20% discount. What marked price is required?",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 1,294.5",
            "INR 1,437.5",
            "INR 1,580.5",
            "INR 1,723.5"
          ],
          "expected": "INR 1,437.5",
          "explanation": "Marked price = sale price ÷ retained fraction. Calculation: 1150 ÷ (1-20 ÷ 100) = INR 1,437.5."
        },
        "hint": {
          "explanation": "Divide by the retained fraction.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o6",
        "description": "Find simple interest on INR 2000 at 6% per year for 3 years.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 324",
            "INR 396",
            "INR 360",
            "INR 432"
          ],
          "expected": "INR 360",
          "explanation": "SI = principal × annual rate × years ÷ 100. Calculation: 2000 × 6 × 3 ÷ 100 = INR 360."
        },
        "hint": {
          "explanation": "Multiply one year's interest by years.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o7",
        "description": "INR 1000 earns INR 240 simple interest over 3 years. Find annual rate.",
        "answer": {
          "kind": "choice",
          "choices": [
            "7%",
            "9%",
            "10%",
            "8%"
          ],
          "expected": "8%",
          "explanation": "Rate% = 100 × interest ÷ (principal × years). Calculation: 100 × 240 ÷ (1000 × 3) = 8%."
        },
        "hint": {
          "explanation": "Divide total interest into annual portions.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o8",
        "description": "INR 3000 earns 10% interest compounded annually for 2 years. Find final amount.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 3,630",
            "INR 3,267",
            "INR 3,993",
            "INR 4,356"
          ],
          "expected": "INR 3,630",
          "explanation": "Amount = principal × (1+rate/100)^years. Calculation: 3000 × (1+10 ÷ 100)^2 = INR 3,630."
        },
        "hint": {
          "explanation": "Apply growth repeatedly to new balance.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o9",
        "description": "On INR 10000 for 2 years at 10% annually, how much more is compounded annual interest than simple interest?",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 90",
            "INR 100",
            "INR 110",
            "INR 120"
          ],
          "expected": "INR 100",
          "explanation": "Difference for two years = principal × (rate/100)². Calculation: 10000 × ((1+10 ÷ 100)^2-1-2 × 10 ÷ 100) = INR 100."
        },
        "hint": {
          "explanation": "Only the first year's interest earns extra interest.",
          "code": ""
        }
      },
      {
        "id": "apt-13-o10",
        "description": "A seller has fixed expenses INR 100, unit cost INR 40, and unit selling price INR 60. How many units must be sold to cover all costs, rounding up?",
        "answer": {
          "kind": "choice",
          "choices": [
            "4",
            "6",
            "5",
            "7"
          ],
          "expected": "5",
          "explanation": "Break-even units = ceil(fixed cost ÷ contribution). Calculation: ceiling(100 ÷ (60-40)) = 5."
        },
        "hint": {
          "explanation": "Subtract variable cost from selling price.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-14",
    "title": "Guild of Work",
    "difficulty": "Apprentice",
    "description": "Work rates, efficiency, pipes and partial completion.",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-14-o1",
        "description": "A finishes a job in 6 hours, B in 12 hours. At constant rates, find combined time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "3 hours",
            "5 hours",
            "4 hours",
            "6 hours"
          ],
          "expected": "4 hours",
          "explanation": "Combined time = reciprocal of sum of rates. Calculation: 1 ÷ (1 ÷ 6+1 ÷ 12) = 4 hours."
        },
        "hint": {
          "explanation": "Use common work units.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o2",
        "description": "A needs 12 days, B needs 6 days. B is what percent more efficient than A?",
        "answer": {
          "kind": "choice",
          "choices": [
            "90%",
            "80%",
            "70%",
            "100%"
          ],
          "expected": "100%",
          "explanation": "Relative efficiency = ratio of inverse times. Calculation: 100 × (12 ÷ 6-1) = 100%."
        },
        "hint": {
          "explanation": "Compare rates, not completion times.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o3",
        "description": "A machine makes 10 units per hour. After 3 hours, how many of 50 required units remain?",
        "answer": {
          "kind": "choice",
          "choices": [
            "20",
            "18",
            "22",
            "24"
          ],
          "expected": "20",
          "explanation": "Remaining = target − rate × time. Calculation: 50-10 × 3 = 20."
        },
        "hint": {
          "explanation": "Calculate completed work first.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o4",
        "description": "A team of 8 workers needs 12 days. How many days for 16 equal-rate workers?",
        "answer": {
          "kind": "choice",
          "choices": [
            "5 days",
            "6 days",
            "7 days",
            "8 days"
          ],
          "expected": "6 days",
          "explanation": "Workers × days is constant. Calculation: 8 × 12 ÷ 16 = 6 days."
        },
        "hint": {
          "explanation": "Scale inversely by team size.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o5",
        "description": "An inlet fills a tank in 4 hours and an outlet drains it in 12 hours. With both open and rates constant, find fill time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "5 hours",
            "7 hours",
            "6 hours",
            "8 hours"
          ],
          "expected": "6 hours",
          "explanation": "Net rate = fill rate − drain rate. Calculation: 1 ÷ (1 ÷ 4-1 ÷ 12) = 6 hours."
        },
        "hint": {
          "explanation": "Use LCM capacity.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o6",
        "description": "A printer produces 5 pages per minute for 4 minutes. How many more pages to reach 50?",
        "answer": {
          "kind": "choice",
          "choices": [
            "27",
            "33",
            "36",
            "30"
          ],
          "expected": "30",
          "explanation": "Outstanding = target − completed. Calculation: 50-5 × 4 = 30."
        },
        "hint": {
          "explanation": "Rate times elapsed minutes gives output.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o7",
        "description": "Together two workers take 6 hours; A alone takes 12 hours. How long does B alone take?",
        "answer": {
          "kind": "choice",
          "choices": [
            "12 hours",
            "10 hours",
            "14 hours",
            "16 hours"
          ],
          "expected": "12 hours",
          "explanation": "B rate = combined rate − A rate. Calculation: 1 ÷ (1 ÷ 6-1 ÷ 12) = 12 hours."
        },
        "hint": {
          "explanation": "Subtract reciprocals.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o8",
        "description": "A shift has 10 workers, each completing 8 tasks per hour. How many tasks in 3 hours?",
        "answer": {
          "kind": "choice",
          "choices": [
            "216",
            "240",
            "264",
            "288"
          ],
          "expected": "240",
          "explanation": "Total = workers × per-worker rate × hours. Calculation: 10 × 8 × 3 = 240."
        },
        "hint": {
          "explanation": "First compute team hourly output.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o9",
        "description": "A machine rate rises from 200 to 300 units/hour. What is the percentage increase in rate?",
        "answer": {
          "kind": "choice",
          "choices": [
            "45%",
            "55%",
            "50%",
            "60%"
          ],
          "expected": "50%",
          "explanation": "Rate increase% = change ÷ old rate × 100. Calculation: 100 × (300-200) ÷ 200 = 50%."
        },
        "hint": {
          "explanation": "Use baseline output.",
          "code": ""
        }
      },
      {
        "id": "apt-14-o10",
        "description": "A takes 12 hours, B 24 hours. They work together for 2 hours, then only B continues. Find B's additional time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "16 hours",
            "20 hours",
            "22 hours",
            "18 hours"
          ],
          "expected": "18 hours",
          "explanation": "Extra time = remaining fraction × B solo time. Calculation: (1-2 × (1 ÷ 12+1 ÷ 24)) × 24 = 18 hours."
        },
        "hint": {
          "explanation": "Subtract their combined work first.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-15",
    "title": "Velocity Run",
    "difficulty": "Apprentice",
    "description": "Relative speed, trains, boats and journeys.",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-15-o1",
        "description": "A vehicle covers 60 km in 3 hours. Find average speed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18 km/h",
            "22 km/h",
            "24 km/h",
            "20 km/h"
          ],
          "expected": "20 km/h",
          "explanation": "Speed = distance ÷ time. Calculation: 60 ÷ 3 = 20 km/h."
        },
        "hint": {
          "explanation": "Use consistent units.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o2",
        "description": "A bus covers 150 km at 30 km/h. Find travel time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "5 hours",
            "4 hours",
            "6 hours",
            "7 hours"
          ],
          "expected": "5 hours",
          "explanation": "Time = distance ÷ speed. Calculation: 150 ÷ 30 = 5 hours."
        },
        "hint": {
          "explanation": "Cancel kilometres.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o3",
        "description": "Convert 36 km/h to m/s.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8 m/s",
            "10 m/s",
            "12 m/s",
            "14 m/s"
          ],
          "expected": "10 m/s",
          "explanation": "m/s = km/h × 5/18. Calculation: 36 ÷ 3.6 = 10 m/s."
        },
        "hint": {
          "explanation": "Divide by 3.6.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o4",
        "description": "Two cars start together in opposite directions at 30 and 40 km/h. How far apart after 2 hours?",
        "answer": {
          "kind": "choice",
          "choices": [
            "126 km",
            "154 km",
            "140 km",
            "168 km"
          ],
          "expected": "140 km",
          "explanation": "Separation = sum of speeds × time. Calculation: (30+40) × 2 = 140 km."
        },
        "hint": {
          "explanation": "Add the speeds.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o5",
        "description": "A slower car travels at 50 km/h, a faster car at 70 km/h, initially 40 km behind. How long to catch up?",
        "answer": {
          "kind": "choice",
          "choices": [
            "1 hours",
            "3 hours",
            "4 hours",
            "2 hours"
          ],
          "expected": "2 hours",
          "explanation": "Catch-up time = gap ÷ relative speed. Calculation: 40 ÷ (70-50) = 2 hours."
        },
        "hint": {
          "explanation": "Subtract same-direction speeds.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o6",
        "description": "A train of length 100 m passes a pole at 20 m/s. Find crossing time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "5 seconds",
            "4 seconds",
            "6 seconds",
            "7 seconds"
          ],
          "expected": "5 seconds",
          "explanation": "Time = train length ÷ speed. Calculation: 100 ÷ 20 = 5 seconds."
        },
        "hint": {
          "explanation": "A pole has negligible length.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o7",
        "description": "Trains of lengths 100 m and 200 m pass in opposite directions at 12 and 8 m/s. Find crossing time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "13 seconds",
            "15 seconds",
            "17 seconds",
            "19 seconds"
          ],
          "expected": "15 seconds",
          "explanation": "Time = sum of lengths ÷ sum of speeds. Calculation: (100+200) ÷ (12+8) = 15 seconds."
        },
        "hint": {
          "explanation": "Use relative speed and both lengths.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o8",
        "description": "A boat travels at 12 km/h in still water with current 3 km/h. Find upstream speed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8 km/h",
            "10 km/h",
            "9 km/h",
            "11 km/h"
          ],
          "expected": "9 km/h",
          "explanation": "Upstream = still-water speed − current. Calculation: 12-3 = 9 km/h."
        },
        "hint": {
          "explanation": "The current opposes the boat.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o9",
        "description": "Downstream speed is 30 km/h, upstream is 24 km/h. Find current speed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "2 km/h",
            "4 km/h",
            "5 km/h",
            "3 km/h"
          ],
          "expected": "3 km/h",
          "explanation": "Current = half the difference. Calculation: (30-24) ÷ 2 = 3 km/h."
        },
        "hint": {
          "explanation": "The current affects both directions.",
          "code": ""
        }
      },
      {
        "id": "apt-15-o10",
        "description": "A cyclist covers 30 km at 60 km/h, then the same distance at 90 km/h. Find average speed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "72 km/h",
            "65 km/h",
            "79 km/h",
            "86 km/h"
          ],
          "expected": "72 km/h",
          "explanation": "Average for equal distance = harmonic mean. Calculation: 2 × 60 × 90 ÷ (60+90) = 72 km/h."
        },
        "hint": {
          "explanation": "Use reciprocal speeds, not arithmetic mean.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-03",
    "title": "The Logic Gate",
    "description": "Practice rule-based sequences, valid deductions and ordering constraints.",
    "difficulty": "Apprentice",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-03-o1",
        "description": "Each term in the sequence is twice the previous term plus one. What comes next: 3, 7, 15, 31, ?",
        "hint": {
          "explanation": "Apply the stated rule to the final displayed term in the sequence.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "63",
          "choices": [
            "63",
            "47",
            "61",
            "62"
          ],
          "explanation": "Applying the stated rule to 31 gives 2 × 31 + 1 = 63."
        }
      },
      {
        "id": "apt-03-o2",
        "description": "All mentors are volunteers. No volunteers are contractors. Which conclusion necessarily follows?",
        "hint": {
          "explanation": "Represent each group as a set. Distinguish what must be true from what could be true.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "No mentors are contractors",
          "choices": [
            "All contractors are mentors",
            "Some mentors are contractors",
            "No mentors are contractors",
            "All volunteers are mentors"
          ],
          "explanation": "Mentors form a subset of volunteers, and volunteers do not overlap with contractors. Mentors therefore cannot be contractors."
        }
      },
      {
        "id": "apt-03-o3",
        "description": "Four interviews A, B, C and D take place one after another. A is before B; C is after B; D is before A. Which order satisfies every condition?",
        "hint": {
          "explanation": "Draw arrows from each earlier interview to each later one and follow the complete chain.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "D, A, B, C",
          "choices": [
            "A, B, C, D",
            "D, B, A, C",
            "D, A, B, C",
            "A, D, C, B"
          ],
          "explanation": "The constraints combine into D before A before B before C. Only D, A, B, C satisfies all three."
        }
      },
      {
        "id": "apt-03-o4",
        "description": "The differences between consecutive terms increase by 2 each time. What comes next: 2, 5, 10, 17, ?",
        "hint": {
          "explanation": "Compare consecutive differences rather than ratios.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "26",
          "choices": [
            "23",
            "26",
            "24",
            "25"
          ],
          "explanation": "The differences are 3, 5 and 7; the next difference is 9. Therefore 17 + 9 = 26."
        }
      },
      {
        "id": "apt-03-o5",
        "description": "Four people sit in one row facing north. Ravi is immediately to the left of Meena. Arjun occupies the far-left seat. Diya sits at the far right. Who sits second from the left?",
        "hint": {
          "explanation": "Mark the fixed end seats before placing the adjacent pair.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Ravi",
          "choices": [
            "Arjun",
            "Ravi",
            "Meena",
            "Diya"
          ],
          "explanation": "Arjun and Diya take seats 1 and 4. Ravi and Meena must occupy seats 2 and 3 respectively."
        }
      },
      {
        "id": "apt-03-o6",
        "description": "All software testers have accounts. Mira has no account. Which conclusion is valid?",
        "hint": {
          "explanation": "Use the contrapositive.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Mira is not a software tester.",
          "choices": [
            "Mira is a software tester.",
            "No tester has an account.",
            "Mira is not a software tester.",
            "All account holders are testers."
          ],
          "explanation": "No account contradicts the required condition for testers."
        }
      },
      {
        "id": "apt-03-o7",
        "description": "If DOG is encoded by reversing its letters, how is CAT encoded?",
        "hint": {
          "explanation": "Reverse the order.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "TAC",
          "choices": [
            "DBU",
            "ACT",
            "CTA",
            "TAC"
          ],
          "explanation": "CAT read backward is TAC."
        }
      },
      {
        "id": "apt-03-o8",
        "description": "A is taller than B; C is shorter than B; D is taller than A. Who is tallest?",
        "hint": {
          "explanation": "Draw one ordered chain.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "D",
          "choices": [
            "D",
            "A",
            "B",
            "C"
          ],
          "explanation": "D > A > B > C."
        }
      },
      {
        "id": "apt-03-o9",
        "description": "All roses are plants. Some plants are edible. Does it follow that some roses are edible?",
        "hint": {
          "explanation": "Do not assume overlapping subsets.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "No, not necessarily.",
          "choices": [
            "Yes, always.",
            "No, not necessarily.",
            "No rose is a plant.",
            "All edible plants are roses."
          ],
          "explanation": "The edible plants need not overlap roses."
        }
      },
      {
        "id": "apt-03-o10",
        "description": "The rule is: append the previous term plus the same constant. What type of sequence results?",
        "hint": {
          "explanation": "Identify how consecutive terms change.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Arithmetic progression",
          "choices": [
            "Geometric progression",
            "Random sequence",
            "Arithmetic progression",
            "Alphabetic sequence"
          ],
          "explanation": "A constant difference defines arithmetic progression."
        }
      }
    ]
  },
  {
    "id": "apt-04",
    "title": "The Wordwright",
    "description": "Train precise reading, subject-verb agreement and vocabulary in context.",
    "difficulty": "Apprentice",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-04-o1",
        "description": "Choose the grammatically correct completion in standard English: Each of the reports ___ a summary.",
        "hint": {
          "explanation": "Identify the grammatical subject rather than the noun closest to the blank.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "contains",
          "choices": [
            "contain",
            "containing",
            "have contained",
            "contains"
          ],
          "explanation": "The subject is the singular pronoun each, not the plural noun reports. The singular present-tense verb is contains."
        }
      },
      {
        "id": "apt-04-o2",
        "description": "In the sentence \"The engineer mitigated the risk with a backup,\" what does mitigated most nearly mean?",
        "hint": {
          "explanation": "Consider what introducing a backup normally does to an existing risk.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "reduced",
          "choices": [
            "ignored",
            "reduced",
            "introduced",
            "measured"
          ],
          "explanation": "Mitigated means made less severe: the backup reduced the risk."
        }
      },
      {
        "id": "apt-04-o3",
        "description": "Read the passage: \"The team will announce a new launch date only after rerunning accessibility checks. Those checks have not yet been rerun.\" What can you conclude?",
        "hint": {
          "explanation": "Look for the necessary condition expressed by the words only after.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "No new launch date has been announced",
          "choices": [
            "All bugs are fixed",
            "No new launch date has been announced",
            "Launch was cancelled",
            "Checks were already rerun"
          ],
          "explanation": "Rerunning the checks is an explicit prerequisite for the announcement. Since it has not happened, the revised date has not been announced."
        }
      },
      {
        "id": "apt-04-o4",
        "description": "Choose the sentence that uses the past tense correctly.",
        "hint": {
          "explanation": "Look for the time expression and choose a finite verb that agrees with it.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Yesterday the team completed the task.",
          "choices": [
            "Yesterday the team completed the task.",
            "Yesterday the team completes the task.",
            "Yesterday the team complete the task.",
            "Yesterday the team completing the task."
          ],
          "explanation": "Yesterday refers to a completed past time, so the simple past completed is appropriate."
        }
      },
      {
        "id": "apt-04-o5",
        "description": "Read: 'The college library will remain open on Saturday for students preparing for exams. The computer lab will follow its usual closure.' Which statement is supported?",
        "hint": {
          "explanation": "Separate the stated exception from the normal schedule.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "The library will open on Saturday.",
          "choices": [
            "The computer lab will open on Saturday.",
            "The library will be closed.",
            "Only computer lab users can study.",
            "The library will open on Saturday."
          ],
          "explanation": "The statement explicitly says the library will remain open on Saturday; the computer lab remains closed."
        }
      },
      {
        "id": "apt-04-o6",
        "description": "Choose the correct completion: The results ___ available now.",
        "hint": {
          "explanation": "Match the subject and verb.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "are",
          "choices": [
            "is",
            "was",
            "are",
            "be"
          ],
          "explanation": "Results is plural; the present plural form is are."
        }
      },
      {
        "id": "apt-04-o7",
        "description": "Choose the nearest meaning of robust.",
        "hint": {
          "explanation": "Think of stability under stress.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Resilient",
          "choices": [
            "Fragile",
            "Temporary",
            "Unclear",
            "Resilient"
          ],
          "explanation": "Robust means strong or resistant to failure."
        }
      },
      {
        "id": "apt-04-o8",
        "description": "Choose the correct sentence.",
        "hint": {
          "explanation": "Check the adjective-preposition pairing.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "She is interested in analytics.",
          "choices": [
            "She is interested in analytics.",
            "She is interested on analytics.",
            "She interested at analytics.",
            "She is interest in analytics."
          ],
          "explanation": "The adjective interested takes in."
        }
      },
      {
        "id": "apt-04-o9",
        "description": "Read: The prototype was successful in the lab but has not been field-tested. What is known?",
        "hint": {
          "explanation": "Distinguish tested evidence from future assumptions.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Lab testing succeeded.",
          "choices": [
            "Field testing succeeded.",
            "Lab testing succeeded.",
            "Deployment is guaranteed.",
            "The prototype failed in lab tests."
          ],
          "explanation": "The first clause states the lab outcome."
        }
      },
      {
        "id": "apt-04-o10",
        "description": "Select the word that best completes: The evidence was insufficient; the claim remained ___.",
        "hint": {
          "explanation": "Consider the consequence of insufficient proof.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "unproven",
          "choices": [
            "verified",
            "certain",
            "unproven",
            "inevitable"
          ],
          "explanation": "Insufficient evidence does not establish the claim."
        }
      }
    ]
  },
  {
    "id": "apt-22",
    "title": "Verbal Command",
    "difficulty": "Apprentice",
    "description": "Reading comprehension, grammar, vocabulary and argument structure.",
    "xpReward": 50,
    "estimatedTime": "15 min",
    "objectives": [
      {
        "id": "apt-22-o1",
        "description": "Choose the correct sentence.",
        "hint": {
          "explanation": "Identify the true subject.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Neither of the proposals is ready.",
          "choices": [
            "Neither of the proposals are ready.",
            "Neither of the proposals is ready.",
            "Neither of the proposals be ready.",
            "Neither of the proposals were ready yesterday and is ready now."
          ],
          "explanation": "Neither is singular in this construction."
        }
      },
      {
        "id": "apt-22-o2",
        "description": "Choose the word closest to concise.",
        "hint": {
          "explanation": "Think of brevity rather than accuracy.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Brief",
          "choices": [
            "Vague",
            "Frequent",
            "Brief",
            "Decorative"
          ],
          "explanation": "Concise means expressing much in few words."
        }
      },
      {
        "id": "apt-22-o3",
        "description": "Choose the antonym of reluctant.",
        "hint": {
          "explanation": "Compare willingness.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Eager",
          "choices": [
            "Hesitant",
            "Unwilling",
            "Cautious",
            "Eager"
          ],
          "explanation": "Eager means willing or enthusiastic, the opposite of reluctant."
        }
      },
      {
        "id": "apt-22-o4",
        "description": "Complete: The team has worked here ___ Monday.",
        "hint": {
          "explanation": "Distinguish a starting point from a duration.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "since",
          "choices": [
            "since",
            "for",
            "during",
            "until"
          ],
          "explanation": "Since introduces the starting point of an ongoing action."
        }
      },
      {
        "id": "apt-22-o5",
        "description": "Choose the correct passive form of 'The analyst verified the data.'",
        "hint": {
          "explanation": "Make the object the subject and preserve tense.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "The data was verified by the analyst.",
          "choices": [
            "The data has verify by the analyst.",
            "The data was verified by the analyst.",
            "The analyst was verified by the data.",
            "The data is verify by the analyst."
          ],
          "explanation": "The passive uses was verified for the simple past."
        }
      },
      {
        "id": "apt-22-o6",
        "description": "Read: The pilot reduced waiting times but increased maintenance costs. Which claim follows?",
        "hint": {
          "explanation": "Separate evidence from judgement.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Maintenance costs rose.",
          "choices": [
            "The pilot failed.",
            "Waiting times rose.",
            "Maintenance costs rose.",
            "Overall costs fell."
          ],
          "explanation": "The passage directly states increased maintenance costs."
        }
      },
      {
        "id": "apt-22-o7",
        "description": "Choose the best connector: The server was overloaded; ___, requests were delayed.",
        "hint": {
          "explanation": "Identify cause and effect.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "therefore",
          "choices": [
            "nevertheless",
            "alternatively",
            "meanwhile",
            "therefore"
          ],
          "explanation": "Therefore signals a consequence."
        }
      },
      {
        "id": "apt-22-o8",
        "description": "Choose the correct spelling.",
        "hint": {
          "explanation": "Check repeated consonants.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Accommodation",
          "choices": [
            "Accommodation",
            "Accomodation",
            "Acommodation",
            "Accommadation"
          ],
          "explanation": "Accommodation has double c and double m."
        }
      },
      {
        "id": "apt-22-o9",
        "description": "Choose the most precise replacement for 'The report gives a very clear explanation.'",
        "hint": {
          "explanation": "Prefer a precise verb and adverb.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "The report explains the issue clearly.",
          "choices": [
            "The report is clear and gives very explanations.",
            "The report explains the issue clearly.",
            "The report gives clarity explaining.",
            "The report does an explanation very clear."
          ],
          "explanation": "The active verb explains conveys the meaning directly."
        }
      },
      {
        "id": "apt-22-o10",
        "description": "Read: A survey sampled only employees working remotely. Which limitation matters most when generalising to all employees?",
        "hint": {
          "explanation": "Check whether the sample matches the population.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "On-site employees were not sampled.",
          "choices": [
            "Surveys cannot measure opinions.",
            "All remote employees dislike surveys.",
            "On-site employees were not sampled.",
            "The sample must have been too large."
          ],
          "explanation": "Remote-only sampling may not represent on-site employees."
        }
      }
    ]
  },
  {
    "id": "apt-06",
    "title": "The Data Analyst",
    "description": "Interpret small interview-style datasets and turn totals, changes and proportions into defensible answers.",
    "difficulty": "Journeyman",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-06-o1",
        "description": "A helpdesk resolves 24, 30, 18 and 32 tickets over four days. What is the daily average?",
        "hint": {
          "explanation": "Add all four daily counts, then divide by the number of days.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "26",
          "choices": [
            "26",
            "24",
            "25",
            "28"
          ],
          "explanation": "The total is 104 tickets. Dividing by 4 days gives 26."
        }
      },
      {
        "id": "apt-06-o2",
        "description": "A dashboard records 200 visits in January and 250 in February. What is the percentage increase?",
        "hint": {
          "explanation": "Use the earlier month as the baseline.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "25%",
          "choices": [
            "25%",
            "20%",
            "40%",
            "50%"
          ],
          "explanation": "The change is 50 visits. Relative to January: 50/200 x 100 = 25%."
        }
      },
      {
        "id": "apt-06-o3",
        "description": "A campus survey has 120 respondents: 30 choose Java, 42 choose Python, 36 choose JavaScript and 12 choose Other. What share chose Python?",
        "hint": {
          "explanation": "The denominator is the total number of respondents.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "35%",
          "choices": [
            "30%",
            "40%",
            "42%",
            "35%"
          ],
          "explanation": "42/120 x 100 = 35%."
        }
      },
      {
        "id": "apt-06-o4",
        "description": "A project budget is INR 50,000. Spending is INR 18,000 on equipment, INR 12,500 on training and INR 9,500 on travel. How much remains?",
        "hint": {
          "explanation": "Combine all expenses before subtracting from budget.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "INR 10,000",
          "choices": [
            "INR 9,000",
            "INR 12,500",
            "INR 10,000",
            "INR 14,000"
          ],
          "explanation": "Total spending = 18,000 + 12,500 + 9,500 = 40,000. Remaining = 50,000 - 40,000 = INR 10,000."
        }
      },
      {
        "id": "apt-06-o5",
        "description": "In April, a service handles 80 complaints and resolves 60. In May, it handles 100 and resolves 70. Which statement about the resolution rate is correct?",
        "hint": {
          "explanation": "Compare the proportions for each month, not just the number resolved.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "It decreased by 5 percentage points.",
          "choices": [
            "It increased by 5 percentage points.",
            "It stayed unchanged.",
            "It decreased by 5 percentage points.",
            "It decreased by 10 percentage points."
          ],
          "explanation": "April's resolution rate was 60/80 = 75%; May's was 70/100 = 70%. The rate fell by 5 percentage points despite more complaints being resolved."
        }
      },
      {
        "id": "apt-06-o6",
        "description": "A team has 200 tasks and 70 successes; another has 400 tasks and 200 successes. Find combined success percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "41%",
            "49%",
            "53%",
            "45%"
          ],
          "expected": "45%",
          "explanation": "Combined rate = all successes ÷ all tasks × 100. Calculation: 100 × (70+200) ÷ (200+400) = 45%."
        },
        "hint": {
          "explanation": "Combine counts before calculating rate.",
          "code": ""
        }
      },
      {
        "id": "apt-06-o7",
        "description": "Response times are 21, 12, 15 seconds. Find median.",
        "answer": {
          "kind": "choice",
          "choices": [
            "15 seconds",
            "13 seconds",
            "17 seconds",
            "19 seconds"
          ],
          "expected": "15 seconds",
          "explanation": "Median = middle sorted value. Calculation: middle value after sorting the observations = 15 seconds."
        },
        "hint": {
          "explanation": "Sort three observations.",
          "code": ""
        }
      },
      {
        "id": "apt-06-o8",
        "description": "Quarter A sells 100 units at INR 300, quarter B sells 200 units at INR 100. What is A revenue minus B revenue?",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 9,000",
            "INR 10,000",
            "INR 11,000",
            "INR 12,000"
          ],
          "expected": "INR 10,000",
          "explanation": "Revenue difference = quantity A × price A − quantity B × price B. Calculation: 100 × 300-200 × 100 = INR 10,000."
        },
        "hint": {
          "explanation": "Compute each revenue separately.",
          "code": ""
        }
      },
      {
        "id": "apt-06-o9",
        "description": "A survey has 30 responses for option A and 60 for B. What percentage of responses chose B? Round to two decimals.",
        "answer": {
          "kind": "choice",
          "choices": [
            "60.67%",
            "72.67%",
            "66.67%",
            "78.67%"
          ],
          "expected": "66.67%",
          "explanation": "Share% = B ÷ (A+B) × 100. Calculation: round(10000 × 60 ÷ (30+60)) ÷ 100 = 66.67%."
        },
        "hint": {
          "explanation": "Use the combined sample.",
          "code": ""
        }
      },
      {
        "id": "apt-06-o10",
        "description": "Budget is INR 10000, actual cost INR 11500. What is overspend as a percentage of budget?",
        "answer": {
          "kind": "choice",
          "choices": [
            "13%",
            "17%",
            "19%",
            "15%"
          ],
          "expected": "15%",
          "explanation": "Overspend% = excess ÷ budget × 100. Calculation: 100 × (11500-10000) ÷ 10000 = 15%."
        },
        "hint": {
          "explanation": "Budget is the baseline.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-16",
    "title": "Mixture Laboratory",
    "difficulty": "Journeyman",
    "description": "Weighted concentrations, replacement and proportions.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-16-o1",
        "description": "A 100 g solution contains 20% salt by mass. How much salt is present?",
        "answer": {
          "kind": "choice",
          "choices": [
            "20 g",
            "18 g",
            "22 g",
            "24 g"
          ],
          "expected": "20 g",
          "explanation": "Solute mass = solution mass × concentration. Calculation: 100 × 20 ÷ 100 = 20 g."
        },
        "hint": {
          "explanation": "Calculate the fraction of total mass.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o2",
        "description": "Mix 40 L of 20% solution with 40 L water, assuming additive volumes. Find new concentration.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8%",
            "10%",
            "12%",
            "14%"
          ],
          "expected": "10%",
          "explanation": "Concentration = solute volume ÷ final volume × 100. Calculation: 40 × 20 ÷ (40+40) = 10%."
        },
        "hint": {
          "explanation": "Solute is conserved.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o3",
        "description": "Mix 10 L of 30% solution with 10 L of 50% solution, assuming additive volumes. Find concentration.",
        "answer": {
          "kind": "choice",
          "choices": [
            "36%",
            "44%",
            "40%",
            "48%"
          ],
          "expected": "40%",
          "explanation": "Weighted concentration = sum of solute amounts ÷ total volume. Calculation: (10 × 30+10 × 50) ÷ (10+10) = 40%."
        },
        "hint": {
          "explanation": "Equal volumes give the arithmetic mean.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o4",
        "description": "Mix 2 kg costing INR 40/kg with 4 kg costing INR 70/kg. Find average cost per kg.",
        "answer": {
          "kind": "choice",
          "choices": [
            "54 INR/kg",
            "66 INR/kg",
            "72 INR/kg",
            "60 INR/kg"
          ],
          "expected": "60 INR/kg",
          "explanation": "Blend unit cost = total cost ÷ total mass. Calculation: (2 × 40+4 × 70) ÷ (2+4) = 60 INR/kg."
        },
        "hint": {
          "explanation": "Weight by kilograms.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o5",
        "description": "Mix a liquid costing INR 20/L with one costing INR 50/L. If 10 L of cheap liquid is used, how many L of expensive liquid yield INR 40/L?",
        "answer": {
          "kind": "choice",
          "choices": [
            "20 L",
            "18 L",
            "22 L",
            "24 L"
          ],
          "expected": "20 L",
          "explanation": "Expensive volume = cheap volume × (target−cheap)/(expensive−target). Calculation: 10 × (40-20) ÷ (50-40) = 20 L."
        },
        "hint": {
          "explanation": "Use distances from the target price.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o6",
        "description": "A 80 g solution is 20% salt. Add 20 g pure salt. Find total salt mass.",
        "answer": {
          "kind": "choice",
          "choices": [
            "33 g",
            "36 g",
            "39 g",
            "42 g"
          ],
          "expected": "36 g",
          "explanation": "Salt mass = old salt + added salt. Calculation: 80 × 20 ÷ 100+20 = 36 g."
        },
        "hint": {
          "explanation": "Water mass is unchanged.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o7",
        "description": "A 40 L uniform solution contains 20% syrup. Remove 20 L and replace with water. Find syrup percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8%",
            "12%",
            "10%",
            "14%"
          ],
          "expected": "10%",
          "explanation": "New concentration = old concentration × retained fraction. Calculation: 20 × (40-20) ÷ 40 = 10%."
        },
        "hint": {
          "explanation": "Removing uniform liquid removes the same proportion of syrup.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o8",
        "description": "A tank of 40 L contains pure milk. Twice remove 20 L and refill with water, mixing each time. What volume of milk remains?",
        "answer": {
          "kind": "choice",
          "choices": [
            "8 L",
            "12 L",
            "14 L",
            "10 L"
          ],
          "expected": "10 L",
          "explanation": "Remaining = original × retained fraction squared. Calculation: 40 × (1-20 ÷ 40)^2 = 10 L."
        },
        "hint": {
          "explanation": "Apply the retained fraction at each step.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o9",
        "description": "A 200 g solution contains 20% salt. Evaporate 40 g water. What percentage is salt now?",
        "answer": {
          "kind": "choice",
          "choices": [
            "25%",
            "23%",
            "27%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "New percent = unchanged salt ÷ remaining mass × 100. Calculation: 200 × 20 ÷ (200-40) = 25%."
        },
        "hint": {
          "explanation": "Only water is lost.",
          "code": ""
        }
      },
      {
        "id": "apt-16-o10",
        "description": "How much water must be added to 20 L of 40% solution to reach 10% concentration, assuming additive volumes?",
        "answer": {
          "kind": "choice",
          "choices": [
            "54 L",
            "60 L",
            "66 L",
            "72 L"
          ],
          "expected": "60 L",
          "explanation": "Final volume = solute volume ÷ target fraction. Calculation: 20 × 40 ÷ 10-20 = 60 L."
        },
        "hint": {
          "explanation": "Subtract original volume from target volume.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-17",
    "title": "Algebra Circuit",
    "difficulty": "Journeyman",
    "description": "Linear equations, inequalities and arithmetic progressions.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-17-o1",
        "description": "Solve 3x + 5 = 35 for x.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8",
            "10",
            "12",
            "14"
          ],
          "expected": "10",
          "explanation": "x = (right side − constant) ÷ coefficient. Calculation: (35-5) ÷ 3 = 10."
        },
        "hint": {
          "explanation": "Undo addition before division.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o2",
        "description": "Given x+y=20 and x−y=6, find x.",
        "answer": {
          "kind": "choice",
          "choices": [
            "11",
            "15",
            "13",
            "17"
          ],
          "expected": "13",
          "explanation": "x = half the sum of equations. Calculation: (20+6) ÷ 2 = 13."
        },
        "hint": {
          "explanation": "Add to eliminate y.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o3",
        "description": "Solve x/4 + 3 = 11 for x.",
        "answer": {
          "kind": "choice",
          "choices": [
            "29",
            "35",
            "38",
            "32"
          ],
          "expected": "32",
          "explanation": "x = denominator × (right side−constant). Calculation: 4 × (11-3) = 32."
        },
        "hint": {
          "explanation": "Isolate the fraction first.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o4",
        "description": "Find the positive solution to x squared = 36.",
        "answer": {
          "kind": "choice",
          "choices": [
            "6",
            "5",
            "7",
            "8"
          ],
          "expected": "6",
          "explanation": "Positive root = square root of constant. Calculation: √(36) = 6."
        },
        "hint": {
          "explanation": "Both signs solve the equation, but only one is positive.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o5",
        "description": "A quadratic has roots 3 and 8. What is their product?",
        "answer": {
          "kind": "choice",
          "choices": [
            "22",
            "24",
            "26",
            "28"
          ],
          "expected": "24",
          "explanation": "Product = root one × root two. Calculation: 3 × 8 = 24."
        },
        "hint": {
          "explanation": "For a monic quadratic, product equals constant term.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o6",
        "description": "An arithmetic progression begins at 10 with common difference 4. Find term 8.",
        "answer": {
          "kind": "choice",
          "choices": [
            "35",
            "41",
            "38",
            "44"
          ],
          "expected": "38",
          "explanation": "Nth term = first + (n−1) × difference. Calculation: 10+(8-1) × 4 = 38."
        },
        "hint": {
          "explanation": "Count gaps, not terms.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o7",
        "description": "An arithmetic progression begins at 6 with difference 2. Find the sum of its first 10 terms.",
        "answer": {
          "kind": "choice",
          "choices": [
            "135",
            "165",
            "180",
            "150"
          ],
          "expected": "150",
          "explanation": "Sum = count × (first+last)/2. Calculation: 10 × (2 × 6+(10-1) × 2) ÷ 2 = 150."
        },
        "hint": {
          "explanation": "Pair first and last terms.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o8",
        "description": "A geometric progression begins at 3 with ratio 2. Find term 5.",
        "answer": {
          "kind": "choice",
          "choices": [
            "48",
            "44",
            "52",
            "56"
          ],
          "expected": "48",
          "explanation": "Nth term = first × ratio^(n−1). Calculation: 3 × 2^(5-1) = 48."
        },
        "hint": {
          "explanation": "Apply the multiplier one fewer time than term index.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o9",
        "description": "Find the largest integer x satisfying 3x + 5 ≤ 29.",
        "answer": {
          "kind": "choice",
          "choices": [
            "7",
            "8",
            "9",
            "10"
          ],
          "expected": "8",
          "explanation": "Isolate x; round the upper bound down. Calculation: floor((29-5) ÷ 3) = 8."
        },
        "hint": {
          "explanation": "Positive division preserves inequality.",
          "code": ""
        }
      },
      {
        "id": "apt-17-o10",
        "description": "Let f(x)= 4x + 3. Find f(5).",
        "answer": {
          "kind": "choice",
          "choices": [
            "21",
            "25",
            "23",
            "27"
          ],
          "expected": "23",
          "explanation": "Substitute the input for x. Calculation: 4 × 5+3 = 23."
        },
        "hint": {
          "explanation": "Multiply before adding.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-18",
    "title": "Chance Engine",
    "difficulty": "Journeyman",
    "description": "Probability, arrangements and selections.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-18-o1",
        "description": "A bag has 50 red balls among 200 equally likely balls. Find probability of red as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "23%",
            "27%",
            "25%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "Probability% = favorable ÷ total × 100. Calculation: 100 × 50 ÷ 200 = 25%."
        },
        "hint": {
          "explanation": "Count favorable outcomes.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o2",
        "description": "Of 100 equally likely tickets, 20 win. Find probability of not winning as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "72%",
            "88%",
            "96%",
            "80%"
          ],
          "expected": "80%",
          "explanation": "Complement% = 100 − win%. Calculation: 100 × (100-20) ÷ 100 = 80%."
        },
        "hint": {
          "explanation": "Count losing tickets.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o3",
        "description": "Two independent events have probabilities 20% and 50%. Find probability both occur as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "10%",
            "8%",
            "12%",
            "14%"
          ],
          "expected": "10%",
          "explanation": "Independent joint probability = product of probabilities. Calculation: 20 × 50 ÷ 100 = 10%."
        },
        "hint": {
          "explanation": "Multiply decimal probabilities, then convert to percent.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o4",
        "description": "Independent alarms trigger with probabilities 10% and 50%. Find probability at least one triggers as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "50%",
            "55%",
            "60%",
            "65%"
          ],
          "expected": "55%",
          "explanation": "At least one = 1 − probability neither occurs. Calculation: 100-(100-10) × (100-50) ÷ 100 = 55%."
        },
        "hint": {
          "explanation": "Multiply failure probabilities first.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o5",
        "description": "Two mutually exclusive events have probabilities 10% and 25%. Find probability either occurs as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "32%",
            "38%",
            "35%",
            "41%"
          ],
          "expected": "35%",
          "explanation": "Disjoint union = sum of probabilities. Calculation: 10+25 = 35%."
        },
        "hint": {
          "explanation": "No overlap needs subtracting.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o6",
        "description": "How many ways can a chairperson and a different secretary be selected from 8 people?",
        "answer": {
          "kind": "choice",
          "choices": [
            "51",
            "61",
            "66",
            "56"
          ],
          "expected": "56",
          "explanation": "Ordered pairs = n(n−1). Calculation: 8 × (8-1) = 56."
        },
        "hint": {
          "explanation": "Choose the chair first, then secretary.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o7",
        "description": "How many distinct two-person teams can be selected from 10 people?",
        "answer": {
          "kind": "choice",
          "choices": [
            "45",
            "41",
            "49",
            "53"
          ],
          "expected": "45",
          "explanation": "Choose two = n(n−1)/2. Calculation: 10 × (10-1) ÷ 2 = 45."
        },
        "hint": {
          "explanation": "Divide ordered pairs by two.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o8",
        "description": "A menu has 4 starters, 5 mains and 3 desserts. How many meals with one of each?",
        "answer": {
          "kind": "choice",
          "choices": [
            "54",
            "60",
            "66",
            "72"
          ],
          "expected": "60",
          "explanation": "Total combinations = product of independent choices. Calculation: 4 × 5 × 3 = 60."
        },
        "hint": {
          "explanation": "Multiply options at each stage.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o9",
        "description": "How many unordered three-person panels can be selected from 6 people?",
        "answer": {
          "kind": "choice",
          "choices": [
            "18",
            "22",
            "20",
            "24"
          ],
          "expected": "20",
          "explanation": "Choose three = n(n−1)(n−2)/6. Calculation: 6 × (6-1) × (6-2) ÷ 6 = 20."
        },
        "hint": {
          "explanation": "Remove the six possible orderings.",
          "code": ""
        }
      },
      {
        "id": "apt-18-o10",
        "description": "Independent tests pass with probabilities 20% and 30%. Find probability exactly one passes as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "35%",
            "41%",
            "44%",
            "38%"
          ],
          "expected": "38%",
          "explanation": "Exactly one = P(A)P(not B)+P(not A)P(B). Calculation: 20 × (100-30) ÷ 100+30 × (100-20) ÷ 100 = 38%."
        },
        "hint": {
          "explanation": "Add the two disjoint cases.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-19",
    "title": "Geometry Forge",
    "difficulty": "Journeyman",
    "description": "Mensuration, right triangles and spatial arithmetic.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-19-o1",
        "description": "A rectangle has length 10 cm and width 6 cm. Find its area.",
        "answer": {
          "kind": "choice",
          "choices": [
            "54 cm²",
            "66 cm²",
            "72 cm²",
            "60 cm²"
          ],
          "expected": "60 cm²",
          "explanation": "Area = length × width. Calculation: 10 × 6 = 60 cm²."
        },
        "hint": {
          "explanation": "Multiply perpendicular dimensions.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o2",
        "description": "A rectangular garden is 14 m long and 7 m wide. Find perimeter.",
        "answer": {
          "kind": "choice",
          "choices": [
            "42 m",
            "38 m",
            "46 m",
            "50 m"
          ],
          "expected": "42 m",
          "explanation": "Perimeter = twice length plus width. Calculation: 2 × (14+7) = 42 m."
        },
        "hint": {
          "explanation": "Opposite sides are equal.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o3",
        "description": "A square has side 6 cm. Find the square of its diagonal length.",
        "answer": {
          "kind": "choice",
          "choices": [
            "65 cm²",
            "72 cm²",
            "79 cm²",
            "86 cm²"
          ],
          "expected": "72 cm²",
          "explanation": "Diagonal squared = side² + side². Calculation: 2 × 6 × 6 = 72 cm²."
        },
        "hint": {
          "explanation": "Use Pythagoras.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o4",
        "description": "A triangle has base 12 cm and perpendicular height 9 cm. Find area.",
        "answer": {
          "kind": "choice",
          "choices": [
            "49 cm²",
            "59 cm²",
            "54 cm²",
            "64 cm²"
          ],
          "expected": "54 cm²",
          "explanation": "Triangle area = base × height ÷ 2. Calculation: 12 × 9 ÷ 2 = 54 cm²."
        },
        "hint": {
          "explanation": "Take half the corresponding rectangle.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o5",
        "description": "A right triangle has perpendicular legs 9 cm and 12 cm. Find hypotenuse.",
        "answer": {
          "kind": "choice",
          "choices": [
            "13 cm",
            "17 cm",
            "19 cm",
            "15 cm"
          ],
          "expected": "15 cm",
          "explanation": "Hypotenuse = square root of sum of squares. Calculation: √(9 × 9+12 × 12) = 15 cm."
        },
        "hint": {
          "explanation": "Recognise scaled 3–4–5 triples.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o6",
        "description": "Using pi = 22/7, find area of a circle of radius 14 cm.",
        "answer": {
          "kind": "choice",
          "choices": [
            "616 cm²",
            "555 cm²",
            "677 cm²",
            "738 cm²"
          ],
          "expected": "616 cm²",
          "explanation": "Circle area = pi × radius². Calculation: 22 ÷ 7 × 14 × 14 = 616 cm²."
        },
        "hint": {
          "explanation": "Square radius before multiplying by pi.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o7",
        "description": "Using pi = 22/7, find volume of a cylinder with radius 14 cm and height 5 cm.",
        "answer": {
          "kind": "choice",
          "choices": [
            "2772 cm³",
            "3080 cm³",
            "3388 cm³",
            "3696 cm³"
          ],
          "expected": "3080 cm³",
          "explanation": "Volume = circular base area × height. Calculation: 22 ÷ 7 × 14 × 14 × 5 = 3080 cm³."
        },
        "hint": {
          "explanation": "Multiply base area by perpendicular height.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o8",
        "description": "A cuboid measures 5 cm by 6 cm by 4 cm. Find volume.",
        "answer": {
          "kind": "choice",
          "choices": [
            "108 cm³",
            "132 cm³",
            "120 cm³",
            "144 cm³"
          ],
          "expected": "120 cm³",
          "explanation": "Volume = length × width × height. Calculation: 5 × 6 × 4 = 120 cm³."
        },
        "hint": {
          "explanation": "Use all three dimensions.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o9",
        "description": "Find total surface area of a cube with edge 4 cm.",
        "answer": {
          "kind": "choice",
          "choices": [
            "87 cm²",
            "105 cm²",
            "114 cm²",
            "96 cm²"
          ],
          "expected": "96 cm²",
          "explanation": "Surface area = six square faces. Calculation: 6 × 4 × 4 = 96 cm²."
        },
        "hint": {
          "explanation": "Find one face then multiply by six.",
          "code": ""
        }
      },
      {
        "id": "apt-19-o10",
        "description": "Corresponding sides of two similar triangles are 6 cm and 12 cm. Another side of the smaller triangle is 9 cm. Find corresponding larger side.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18 cm",
            "16 cm",
            "20 cm",
            "22 cm"
          ],
          "expected": "18 cm",
          "explanation": "Large side = small side × scale factor. Calculation: 12 × 9 ÷ 6 = 18 cm."
        },
        "hint": {
          "explanation": "Use corresponding sides.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-20",
    "title": "Applied Physics Lab",
    "difficulty": "Journeyman",
    "description": "SI-unit mechanics, energy, electricity and waves.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-20-o1",
        "description": "A mass of 5 kg accelerates at 3 m/s². Find net force.",
        "answer": {
          "kind": "choice",
          "choices": [
            "15 N",
            "13 N",
            "17 N",
            "19 N"
          ],
          "expected": "15 N",
          "explanation": "Net force = mass × acceleration. Calculation: 5 × 3 = 15 N."
        },
        "hint": {
          "explanation": "Use kilograms and metres per second squared.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o2",
        "description": "Velocity rises uniformly from 6 m/s to 18 m/s in 4 s. Find acceleration.",
        "answer": {
          "kind": "choice",
          "choices": [
            "2 m/s²",
            "3 m/s²",
            "4 m/s²",
            "5 m/s²"
          ],
          "expected": "3 m/s²",
          "explanation": "Acceleration = velocity change ÷ time. Calculation: (18-6) ÷ 4 = 3 m/s²."
        },
        "hint": {
          "explanation": "Subtract initial velocity.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o3",
        "description": "A body starts at 4 m/s and accelerates constantly at 2 m/s² for 6 s. Find final velocity.",
        "answer": {
          "kind": "choice",
          "choices": [
            "14 m/s",
            "18 m/s",
            "16 m/s",
            "20 m/s"
          ],
          "expected": "16 m/s",
          "explanation": "v = u + at. Calculation: 4+2 × 6 = 16 m/s."
        },
        "hint": {
          "explanation": "Multiply acceleration by time first.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o4",
        "description": "A body starts at 5 m/s with constant acceleration 4 m/s² for 2 s. Find displacement in the initial direction.",
        "answer": {
          "kind": "choice",
          "choices": [
            "16 m",
            "20 m",
            "22 m",
            "18 m"
          ],
          "expected": "18 m",
          "explanation": "s = ut + at²/2. Calculation: 5 × 2+.5 × 4 × 2 × 2 = 18 m."
        },
        "hint": {
          "explanation": "Add initial-velocity and acceleration contributions.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o5",
        "description": "A constant force of 10 N acts along a displacement of 8 m. Find work done by the force.",
        "answer": {
          "kind": "choice",
          "choices": [
            "80 J",
            "72 J",
            "88 J",
            "96 J"
          ],
          "expected": "80 J",
          "explanation": "Work = force × parallel displacement. Calculation: 10 × 8 = 80 J."
        },
        "hint": {
          "explanation": "Force and displacement are aligned.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o6",
        "description": "A 4 kg object travels at 6 m/s. Find kinetic energy.",
        "answer": {
          "kind": "choice",
          "choices": [
            "65 J",
            "72 J",
            "79 J",
            "86 J"
          ],
          "expected": "72 J",
          "explanation": "KE = mass × speed²/2. Calculation: .5 × 4 × 6 × 6 = 72 J."
        },
        "hint": {
          "explanation": "Square speed before multiplying.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o7",
        "description": "A machine does 600 J of work in 6 s. Find average power.",
        "answer": {
          "kind": "choice",
          "choices": [
            "90 W",
            "110 W",
            "100 W",
            "120 W"
          ],
          "expected": "100 W",
          "explanation": "Power = work ÷ time. Calculation: 600 ÷ 6 = 100 W."
        },
        "hint": {
          "explanation": "Watts are joules per second.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o8",
        "description": "A resistor has 12 V across it and resistance 3 ohms. Find current.",
        "answer": {
          "kind": "choice",
          "choices": [
            "3 A",
            "5 A",
            "6 A",
            "4 A"
          ],
          "expected": "4 A",
          "explanation": "Current = voltage ÷ resistance. Calculation: 12 ÷ 3 = 4 A."
        },
        "hint": {
          "explanation": "Use volts and ohms.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o9",
        "description": "A device draws 4 A at 12 V DC. Find electrical power.",
        "answer": {
          "kind": "choice",
          "choices": [
            "48 W",
            "44 W",
            "52 W",
            "56 W"
          ],
          "expected": "48 W",
          "explanation": "Electrical power = voltage × current. Calculation: 4 × 12 = 48 W."
        },
        "hint": {
          "explanation": "Multiply SI values.",
          "code": ""
        }
      },
      {
        "id": "apt-20-o10",
        "description": "A wave has frequency 20 Hz and wavelength 3 m. Find wave speed.",
        "answer": {
          "kind": "choice",
          "choices": [
            "54 m/s",
            "60 m/s",
            "66 m/s",
            "72 m/s"
          ],
          "expected": "60 m/s",
          "explanation": "Wave speed = frequency × wavelength. Calculation: 20 × 3 = 60 m/s."
        },
        "hint": {
          "explanation": "Hertz times metres gives metres per second.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-21",
    "title": "Data Insights",
    "difficulty": "Journeyman",
    "description": "Interpret datasets, compare rates and solve quantitative business cases.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-21-o1",
        "description": "Sales target is 100 units and actual sales are 75. How many more units are needed?",
        "answer": {
          "kind": "choice",
          "choices": [
            "23",
            "25",
            "27",
            "29"
          ],
          "expected": "25",
          "explanation": "Shortfall = target − actual. Calculation: 100-75 = 25."
        },
        "hint": {
          "explanation": "Subtract actual from target.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o2",
        "description": "Monthly users grew from 200 to 240. Find growth rate as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "18%",
            "22%",
            "20%",
            "24%"
          ],
          "expected": "20%",
          "explanation": "Growth rate = change ÷ initial × 100. Calculation: 100 × (240-200) ÷ 200 = 20%."
        },
        "hint": {
          "explanation": "Use earlier month.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o3",
        "description": "Product A sells 30 units at INR 50, B sells 20 units at INR 80. Find total revenue.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 2,790",
            "INR 3,410",
            "INR 3,720",
            "INR 3,100"
          ],
          "expected": "INR 3,100",
          "explanation": "Revenue = sum of quantity × unit price. Calculation: 30 × 50+20 × 80 = INR 3,100."
        },
        "hint": {
          "explanation": "Calculate products separately.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o4",
        "description": "Channel A has 200 visitors and 60 conversions; B has 400 visitors and 240 conversions. Find overall conversion rate as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "50%",
            "45%",
            "55%",
            "60%"
          ],
          "expected": "50%",
          "explanation": "Overall rate = total conversions ÷ total visitors × 100. Calculation: 100 × (60+240) ÷ (200+400) = 50%."
        },
        "hint": {
          "explanation": "Avoid averaging two rates equally.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o5",
        "description": "Market volume is 400 units and firm sales are 100. Find share as a percentage.",
        "answer": {
          "kind": "choice",
          "choices": [
            "23%",
            "25%",
            "27%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "Share% = firm units ÷ market units × 100. Calculation: 100 × 100 ÷ 400 = 25%."
        },
        "hint": {
          "explanation": "Divide by market total.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o6",
        "description": "Find median of the observations 21, 10, 18, 12, 14.",
        "answer": {
          "kind": "choice",
          "choices": [
            "12",
            "16",
            "14",
            "18"
          ],
          "expected": "14",
          "explanation": "Median = middle sorted observation. Calculation: middle value after sorting the observations = 14."
        },
        "hint": {
          "explanation": "Sort before selecting the middle.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o7",
        "description": "Find range of the observations 18, 25, 34, 20.",
        "answer": {
          "kind": "choice",
          "choices": [
            "14",
            "18",
            "20",
            "16"
          ],
          "expected": "16",
          "explanation": "Range = maximum − minimum. Calculation: max(18,25,34,20)-min(18,25,34,20) = 16."
        },
        "hint": {
          "explanation": "Identify extremes.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o8",
        "description": "A survey has 200 respondents; 40 choose option A. What is the corresponding pie chart sector angle?",
        "answer": {
          "kind": "choice",
          "choices": [
            "72 degrees",
            "65 degrees",
            "79 degrees",
            "86 degrees"
          ],
          "expected": "72 degrees",
          "explanation": "Angle = proportion × 360 degrees. Calculation: 360 × 40 ÷ 200 = 72 degrees."
        },
        "hint": {
          "explanation": "Convert the share to a fraction of a full circle.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o9",
        "description": "Opening stock is 80; received 25; sold 40; damaged 5. Find usable closing stock.",
        "answer": {
          "kind": "choice",
          "choices": [
            "54",
            "60",
            "66",
            "72"
          ],
          "expected": "60",
          "explanation": "Closing stock = opening + receipts − outflows. Calculation: 80+25-40-5 = 60."
        },
        "hint": {
          "explanation": "Subtract sales and damage separately.",
          "code": ""
        }
      },
      {
        "id": "apt-21-o10",
        "description": "Budget is INR 10000. Salaries use INR 4000, tools INR 3500. What percentage remains unallocated?",
        "answer": {
          "kind": "choice",
          "choices": [
            "23%",
            "27%",
            "25%",
            "29%"
          ],
          "expected": "25%",
          "explanation": "Remaining share = remaining budget ÷ total × 100. Calculation: 100 × (10000-4000-3500) ÷ 10000 = 25%."
        },
        "hint": {
          "explanation": "Subtract all allocated funds.",
          "code": ""
        }
      }
    ]
  },
  {
    "id": "apt-07",
    "title": "The Reasoning Chamber",
    "description": "Solve multi-step quantitative and logical problems with clearly stated constraints.",
    "difficulty": "Journeyman",
    "xpReward": 75,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-07-o1",
        "description": "A bag contains red and blue tokens in the ratio 3:2. There are 25 tokens. If 5 blue tokens are added, what is the new red:blue ratio?",
        "hint": {
          "explanation": "Convert the initial ratio to counts before changing the total.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "1:1",
          "choices": [
            "2:3",
            "3:2",
            "3:1",
            "1:1"
          ],
          "explanation": "Initially red = 15 and blue = 10. Adding 5 blue gives 15 red and 15 blue, or 1:1."
        }
      },
      {
        "id": "apt-07-o2",
        "description": "An employee earns INR 20,000 per month. A 10% raise is followed by a 10% reduction of the raised salary. What is the final monthly salary?",
        "hint": {
          "explanation": "Successive percentages apply to the new amounts, not the original amount.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "INR 19,800",
          "choices": [
            "INR 19,800",
            "INR 19,000",
            "INR 20,000",
            "INR 20,200"
          ],
          "explanation": "The new salary after the raise is 22,000; the reduction is 2,200. The final salary is 19,800."
        }
      },
      {
        "id": "apt-07-o3",
        "description": "Five interviews P, Q, R, S and T occupy five slots. P is immediately before Q, R is immediately after Q, S is before P, and T is after R. Which order must occur?",
        "hint": {
          "explanation": "Group immediate-neighbor requirements into a single block.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "S, P, Q, R, T",
          "choices": [
            "P, Q, S, R, T",
            "S, P, R, Q, T",
            "S, P, Q, R, T",
            "T, S, P, Q, R"
          ],
          "explanation": "P-Q-R is a consecutive block, S must precede it and T must follow it. The only possible order is S-P-Q-R-T."
        }
      },
      {
        "id": "apt-07-o4",
        "description": "All interns attend orientation. Some interns are remote workers. Which conclusion necessarily follows?",
        "hint": {
          "explanation": "Follow the guaranteed intersection without reversing a universal statement.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Some remote workers attend orientation.",
          "choices": [
            "Some remote workers attend orientation.",
            "All remote workers attend orientation.",
            "No remote workers attend orientation.",
            "All orientation attendees are interns."
          ],
          "explanation": "At least one intern is a remote worker. Since every intern attends orientation, at least one remote worker attends orientation."
        }
      },
      {
        "id": "apt-07-o5",
        "description": "A train 120 metres long passes a pole in 6 seconds at constant speed. How long will it take to completely pass a 180-metre platform at the same speed?",
        "hint": {
          "explanation": "A train must move its own length in addition to the platform length.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "15 seconds",
          "choices": [
            "9 seconds",
            "12 seconds",
            "15 seconds",
            "18 seconds"
          ],
          "explanation": "Speed = 120/6 = 20 m/s. Passing the platform requires covering 120 + 180 = 300 m; time = 300/20 = 15 s."
        }
      },
      {
        "id": "apt-07-o6",
        "description": "Two cars approach each other from 200 km apart at 40 and 60 km/h. Find meeting time.",
        "answer": {
          "kind": "choice",
          "choices": [
            "2 hours",
            "1 hours",
            "3 hours",
            "4 hours"
          ],
          "expected": "2 hours",
          "explanation": "Meeting time = gap ÷ sum of speeds. Calculation: 200 ÷ (40+60) = 2 hours."
        },
        "hint": {
          "explanation": "Use relative closing speed.",
          "code": ""
        }
      },
      {
        "id": "apt-07-o7",
        "description": "A tank has 40 L pure juice. Remove 20 L, refill with water, mix, then remove 20 L and refill again. Find juice remaining.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8 L",
            "10 L",
            "12 L",
            "14 L"
          ],
          "expected": "10 L",
          "explanation": "Remaining = original × retained fractions. Calculation: 40 × (1-20 ÷ 40) × (1-20 ÷ 40) = 10 L."
        },
        "hint": {
          "explanation": "Apply replacement twice.",
          "code": ""
        }
      },
      {
        "id": "apt-07-o8",
        "description": "Two numbers sum to 20, and the larger exceeds the smaller by 8. Find smaller.",
        "answer": {
          "kind": "choice",
          "choices": [
            "5",
            "7",
            "6",
            "8"
          ],
          "expected": "6",
          "explanation": "Smaller = (sum−difference)/2. Calculation: (20-8) ÷ 2 = 6."
        },
        "hint": {
          "explanation": "Subtract difference before halving.",
          "code": ""
        }
      },
      {
        "id": "apt-07-o9",
        "description": "A report can be released only after audit and legal approval. The audit passed; legal has not responded. Which conclusion is valid?",
        "hint": {
          "explanation": "Check all necessary conditions.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Release conditions are not yet satisfied.",
          "choices": [
            "The report must be released.",
            "Release conditions are not yet satisfied.",
            "The audit failed.",
            "Legal approval is optional."
          ],
          "explanation": "Both prerequisites are required; one remains unconfirmed."
        }
      },
      {
        "id": "apt-07-o10",
        "description": "A manager says every successful candidate practiced daily. Rohan practiced daily. Which inference is justified?",
        "hint": {
          "explanation": "Avoid reversing the implication.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Success is not established.",
          "choices": [
            "Rohan succeeded.",
            "Rohan failed.",
            "Success is not established.",
            "Daily practice guarantees success."
          ],
          "explanation": "The statement gives a necessary condition, not a sufficient one."
        }
      }
    ]
  },
  {
    "id": "apt-23",
    "title": "The Strategy Table",
    "difficulty": "Journeyman",
    "description": "Seating, ordering, scheduling and data sufficiency.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-23-o1",
        "description": "A, B, C, D sit in a row facing north. B is immediately left of C; D is far right; A is far left. Who is immediately right of B?",
        "hint": {
          "explanation": "Fix endpoints and the adjacent block.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "C",
          "choices": [
            "A",
            "C",
            "D",
            "Cannot be determined"
          ],
          "explanation": "The arrangement is A B C D."
        }
      },
      {
        "id": "apt-23-o2",
        "description": "P, Q, R, S present in that order except S presents before P. Q is immediately before R. Which order satisfies this?",
        "hint": {
          "explanation": "Combine the constraints into a chain.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "S P Q R",
          "choices": [
            "P S R Q",
            "R Q S P",
            "S P Q R",
            "P Q R S"
          ],
          "explanation": "S precedes P and Q-R is consecutive."
        }
      },
      {
        "id": "apt-23-o3",
        "description": "A courier visits Lab, Office, Store, Library. Lab precedes Store; Office precedes Lab; Library is last. Which is second?",
        "hint": {
          "explanation": "Start with the predecessor chain.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Lab",
          "choices": [
            "Office",
            "Store",
            "Library",
            "Lab"
          ],
          "explanation": "Office, Lab, Store, Library is forced."
        }
      },
      {
        "id": "apt-23-o4",
        "description": "A, B, C sit around a circular table. B is clockwise from A and C is clockwise from B. Who is immediately clockwise from C?",
        "hint": {
          "explanation": "Wrap around the circle.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "A",
          "choices": [
            "A",
            "B",
            "C",
            "Cannot be determined"
          ],
          "explanation": "The clockwise cycle is A-B-C-A."
        }
      },
      {
        "id": "apt-23-o5",
        "description": "M, N, O, P have different ranks. M ranks above N; N above O; P above M. Who ranks lowest?",
        "hint": {
          "explanation": "Write the ranking as inequalities.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "O",
          "choices": [
            "N",
            "O",
            "P",
            "M"
          ],
          "explanation": "P > M > N > O."
        }
      },
      {
        "id": "apt-23-o6",
        "description": "Three tasks require design before build and build before test. Which task can be done first?",
        "hint": {
          "explanation": "Find the task with no prerequisite.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Design",
          "choices": [
            "Build",
            "Test",
            "Design",
            "Any task"
          ],
          "explanation": "Design is the prerequisite of the other tasks."
        }
      },
      {
        "id": "apt-23-o7",
        "description": "J and K work on different days from Monday and Tuesday. J does not work Monday. When does K work?",
        "hint": {
          "explanation": "Eliminate the forbidden assignment.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Monday",
          "choices": [
            "Tuesday",
            "Both days",
            "Cannot be determined",
            "Monday"
          ],
          "explanation": "J works Tuesday, leaving Monday for K."
        }
      },
      {
        "id": "apt-23-o8",
        "description": "Four files A, B, C, D are sorted. A precedes C, B precedes C, D follows C. Which must be third?",
        "hint": {
          "explanation": "Count mandatory predecessors and successors.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "C",
          "choices": [
            "C",
            "A",
            "B",
            "D"
          ],
          "explanation": "A and B both occupy positions before C; D after."
        }
      },
      {
        "id": "apt-23-o9",
        "description": "Can the project be approved? Rule: both security and quality review must pass. Statement I: security passed. Statement II: quality passed. Which information suffices?",
        "hint": {
          "explanation": "Evaluate each statement separately, then combine.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Both together, neither alone",
          "choices": [
            "I alone",
            "Both together, neither alone",
            "II alone",
            "Neither even together"
          ],
          "explanation": "Approval needs both conditions, confirmed only jointly."
        }
      },
      {
        "id": "apt-23-o10",
        "description": "Can a visitor enter? Rule: either an employee badge or a valid guest pass permits entry. I: visitor has a badge. II: visitor has a valid guest pass. Which suffices?",
        "hint": {
          "explanation": "Distinguish OR from AND.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Either statement alone",
          "choices": [
            "I only",
            "II only",
            "Either statement alone",
            "Both are required"
          ],
          "explanation": "Either satisfies a sufficient condition."
        }
      }
    ]
  },
  {
    "id": "apt-24",
    "title": "Cipher and Deduction",
    "difficulty": "Journeyman",
    "description": "Coding-decoding, analogies, syllogisms and critical reasoning.",
    "xpReward": 65,
    "estimatedTime": "20 min",
    "objectives": [
      {
        "id": "apt-24-o1",
        "description": "A code replaces each letter with its next alphabet letter, wrapping Z to A. Encode MAP.",
        "hint": {
          "explanation": "Apply the same rule letter by letter.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "NBQ",
          "choices": [
            "MBO",
            "NBQ",
            "LZO",
            "NBR"
          ],
          "explanation": "M→N, A→B, P→Q."
        }
      },
      {
        "id": "apt-24-o2",
        "description": "A code reverses the order of letters. Encode TRAIN.",
        "hint": {
          "explanation": "Reverse positions, not alphabet values.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "NIART",
          "choices": [
            "TNIAR",
            "RAIN T",
            "NIART",
            "NIRAT"
          ],
          "explanation": "Reading TRAIN backward gives NIART."
        }
      },
      {
        "id": "apt-24-o3",
        "description": "In a code, vowels are replaced with *. Encode CODE.",
        "hint": {
          "explanation": "Identify vowels before substituting.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "C*D*",
          "choices": [
            "*O*E",
            "C*DE",
            "COD*",
            "C*D*"
          ],
          "explanation": "O and E are vowels."
        }
      },
      {
        "id": "apt-24-o4",
        "description": "Which pair has the same relationship as thermometer:temperature?",
        "hint": {
          "explanation": "Identify the function of the object.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Clock:time",
          "choices": [
            "Clock:time",
            "Pen:paper",
            "Book:author",
            "Cup:tea"
          ],
          "explanation": "Both objects measure the associated quantity."
        }
      },
      {
        "id": "apt-24-o5",
        "description": "All auditors are employees. Some auditors are certified. Which conclusion follows?",
        "hint": {
          "explanation": "Follow the guaranteed intersection.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Some employees are certified.",
          "choices": [
            "All employees are auditors.",
            "Some employees are certified.",
            "No employees are certified.",
            "All certified people are auditors."
          ],
          "explanation": "Certified auditors are employees."
        }
      },
      {
        "id": "apt-24-o6",
        "description": "No archived file is editable. File X is editable. What follows?",
        "hint": {
          "explanation": "Use the contrapositive.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "X is not archived.",
          "choices": [
            "X is archived.",
            "All non-archived files are editable.",
            "X is not archived.",
            "X is a folder."
          ],
          "explanation": "An editable file cannot belong to the disjoint archived set."
        }
      },
      {
        "id": "apt-24-o7",
        "description": "If a request is approved, it is logged. A request is not logged. What follows?",
        "hint": {
          "explanation": "Apply modus tollens.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "It was not approved.",
          "choices": [
            "It was approved.",
            "All logged requests are approved.",
            "The request did not exist.",
            "It was not approved."
          ],
          "explanation": "Not logged rules out approval."
        }
      },
      {
        "id": "apt-24-o8",
        "description": "A colleague claims remote work caused better output because output rose after remote work began. What weakens the claim?",
        "hint": {
          "explanation": "Look for a confounding factor.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "A new automation system also launched then.",
          "choices": [
            "A new automation system also launched then.",
            "Output is measurable.",
            "Remote work began on Monday.",
            "The colleague works remotely."
          ],
          "explanation": "Another simultaneous change offers an alternative cause."
        }
      },
      {
        "id": "apt-24-o9",
        "description": "Which is the odd one out by function?",
        "hint": {
          "explanation": "Compare typical uses.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Thermometer",
          "choices": [
            "Keyboard",
            "Thermometer",
            "Mouse",
            "Touchpad"
          ],
          "explanation": "Thermometer measures temperature; the others are common computer input peripherals."
        }
      },
      {
        "id": "apt-24-o10",
        "description": "A rule permits entry only if ID is verified. Sam's ID is verified. What can be inferred?",
        "hint": {
          "explanation": "Do not reverse an only-if condition.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Entry is possible but not guaranteed.",
          "choices": [
            "Sam must enter.",
            "Sam must be refused.",
            "Entry is possible but not guaranteed.",
            "Verification is unnecessary."
          ],
          "explanation": "Verification is necessary, not sufficient."
        }
      }
    ]
  },
  {
    "id": "apt-05",
    "title": "The Interview Trial",
    "description": "A short mixed practice challenge covering percentage profit, probability and evidence-based inference.",
    "difficulty": "Boss",
    "xpReward": 70,
    "estimatedTime": "25 min",
    "isBossQuest": true,
    "objectives": [
      {
        "id": "apt-05-o1",
        "description": "An item costs INR 500 and is sold for INR 650, with no additional expenses. What is the profit as a percentage of cost?",
        "hint": {
          "explanation": "Find the profit first and divide it by the cost, as the question specifies.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "30%",
          "choices": [
            "15%",
            "30%",
            "23%",
            "150%"
          ],
          "explanation": "Profit is 650 − 500 = 150. Profit as a percentage of cost is 150 ÷ 500 × 100 = 30%."
        }
      },
      {
        "id": "apt-05-o2",
        "description": "A bag contains three red balls and two blue balls. One ball is selected uniformly at random. What is the probability of selecting a red ball?",
        "hint": {
          "explanation": "Count the favorable outcomes and the total equally likely outcomes.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "3/5",
          "choices": [
            "2/5",
            "2/3",
            "3/5",
            "3/2"
          ],
          "explanation": "There are three favorable outcomes out of five equally likely outcomes, so the probability is 3/5."
        }
      },
      {
        "id": "apt-05-o3",
        "description": "Read the statement: \"No shortlisted applicants lacked a portfolio. Riya has a portfolio.\" Which conclusion is logically justified?",
        "hint": {
          "explanation": "Check whether the statement gives a necessary condition, a sufficient condition, or both.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Riya's shortlist status is not determined",
          "choices": [
            "Riya was shortlisted",
            "Riya was rejected",
            "Riya lacks a portfolio",
            "Riya's shortlist status is not determined"
          ],
          "explanation": "A portfolio was necessary for being shortlisted, but the statement does not say a portfolio was sufficient. Riya may or may not have been shortlisted."
        }
      },
      {
        "id": "apt-05-o4",
        "description": "You deposit INR 8,000 at 5% simple interest per year for 2 years. How much interest do you earn?",
        "hint": {
          "explanation": "Distinguish the interest earned from the final account balance.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "INR 800",
          "choices": [
            "INR 400",
            "INR 800",
            "INR 820",
            "INR 8,800"
          ],
          "explanation": "Simple interest = principal x annual rate x years = 8000 x 0.05 x 2 = INR 800."
        }
      },
      {
        "id": "apt-05-o5",
        "description": "Which number is divisible by both 6 and 8?",
        "hint": {
          "explanation": "Find the least common multiple, or test each candidate against both divisors.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "48",
          "choices": [
            "18",
            "48",
            "30",
            "42"
          ],
          "explanation": "The least common multiple of 6 and 8 is 24. Of the choices, only 48 is a multiple of 24."
        }
      },
      {
        "id": "apt-05-o6",
        "description": "A product costing INR 1000 is marked up by 50%, then discounted by 20% and 10% successively. Find the selling price.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 972",
            "INR 1,188",
            "INR 1,080",
            "INR 1,296"
          ],
          "expected": "INR 1,080",
          "explanation": "Sale price = cost × markup factor × both retained-price factors. Calculation: 1000 × (1+50 ÷ 100) × (1-20 ÷ 100) × (1-10 ÷ 100) = INR 1,080."
        },
        "hint": {
          "explanation": "Use multiplicative factors in transaction order.",
          "code": ""
        }
      },
      {
        "id": "apt-05-o7",
        "description": "A completes a job in 12 hours, B in 24 hours. They work together for 2 hours; then B stops. Find additional time A needs.",
        "answer": {
          "kind": "choice",
          "choices": [
            "8 hours",
            "10 hours",
            "11 hours",
            "9 hours"
          ],
          "expected": "9 hours",
          "explanation": "Additional solo time = remaining fraction × A solo time. Calculation: (1-2 × (1 ÷ 12+1 ÷ 24)) × 12 = 9 hours."
        },
        "hint": {
          "explanation": "Compute the shared work first, then use the remaining worker’s rate.",
          "code": ""
        }
      },
      {
        "id": "apt-05-o8",
        "description": "Blend 20 kg at INR 40/kg with 60 kg at INR 60/kg. Find unit cost.",
        "answer": {
          "kind": "choice",
          "choices": [
            "55 INR/kg",
            "50 INR/kg",
            "60 INR/kg",
            "65 INR/kg"
          ],
          "expected": "55 INR/kg",
          "explanation": "Unit cost = total cost ÷ total mass. Calculation: (20 × 40+60 × 60) ÷ (20+60) = 55 INR/kg."
        },
        "hint": {
          "explanation": "Weight each price by quantity.",
          "code": ""
        }
      },
      {
        "id": "apt-05-o9",
        "description": "A candidate pool has 6 developers and 4 testers. How many unordered pairs contain at least one tester?",
        "answer": {
          "kind": "choice",
          "choices": [
            "27",
            "30",
            "33",
            "36"
          ],
          "expected": "30",
          "explanation": "Ways = all pairs − pairs consisting entirely of developers. Calculation: (6+4) × (6+4-1) ÷ 2-6 × (6-1) ÷ 2 = 30."
        },
        "hint": {
          "explanation": "Count the complement instead of splitting into multiple cases.",
          "code": ""
        }
      },
      {
        "id": "apt-05-o10",
        "description": "Only candidates with a verified portfolio reach the final round. A candidate did not reach the final round. What follows?",
        "hint": {
          "explanation": "Do not infer absence of a requirement from absence of the outcome.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Portfolio verification status is unknown.",
          "choices": [
            "The candidate has no portfolio.",
            "The candidate has a verified portfolio.",
            "Portfolio verification status is unknown.",
            "All verified candidates reach finals."
          ],
          "explanation": "A necessary condition need not be sufficient."
        }
      }
    ]
  },
  {
    "id": "apt-08",
    "title": "Placement Gauntlet",
    "description": "Finish a mixed placement-style mock covering quantitative reasoning, probability, scheduling and verbal inference. Work at your own pace.",
    "difficulty": "Boss",
    "xpReward": 90,
    "estimatedTime": "25 min",
    "isBossQuest": true,
    "objectives": [
      {
        "id": "apt-08-o1",
        "description": "A product marked at INR 1,000 has successive discounts of 20% and 10% on the reduced price. What is the final selling price?",
        "hint": {
          "explanation": "Apply each discount to the price immediately preceding it.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "INR 720",
          "choices": [
            "INR 700",
            "INR 750",
            "INR 800",
            "INR 720"
          ],
          "explanation": "After 20% off the price is 800; taking 10% off 800 gives 720."
        }
      },
      {
        "id": "apt-08-o2",
        "description": "Machine A completes a batch in 8 hours and machine B completes it in 12 hours. Both run together for 2 hours, then A stops. At constant rates, how many more hours does B need to finish the batch?",
        "hint": {
          "explanation": "Calculate the fraction completed in the shared period, then apply B's rate alone.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "7 hours",
          "choices": [
            "5 hours",
            "7 hours",
            "6 hours",
            "8 hours"
          ],
          "explanation": "In 2 hours the machines complete 2 x (1/8 + 1/12) = 5/12. Remaining work is 7/12. B completes 1/12 per hour, so it needs 7 more hours."
        }
      },
      {
        "id": "apt-08-o3",
        "description": "A box contains 4 green and 6 yellow pens. Two pens are drawn without replacement, uniformly each time. What is the probability that both are green?",
        "hint": {
          "explanation": "Update both favorable counts and total counts after the first draw.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "2/15",
          "choices": [
            "4/25",
            "2/5",
            "2/15",
            "6/25"
          ],
          "explanation": "First green has probability 4/10; after removing it, second green has probability 3/9. Product = 12/90 = 2/15."
        }
      },
      {
        "id": "apt-08-o4",
        "description": "A written exam is required before every technical interview. The technical interview is required before every offer. A candidate has received an offer. Which fact necessarily follows?",
        "hint": {
          "explanation": "Follow prerequisite relationships backward from the confirmed outcome.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "The candidate completed the written exam.",
          "choices": [
            "The candidate completed the written exam.",
            "The written exam was waived.",
            "The candidate had an offer before the interview.",
            "Every exam candidate received an offer."
          ],
          "explanation": "The offer requires the technical interview, which in turn requires the written exam. Both prerequisites must have been met."
        }
      },
      {
        "id": "apt-08-o5",
        "description": "Read: 'The company expanded its internship programme after reviewing past mentor feedback. The new cohort will be larger, but the final selection criteria have not been published.' Which claim is NOT supported?",
        "hint": {
          "explanation": "Notice the negative wording in the question and compare each claim to the passage.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "The final selection criteria have been published.",
          "choices": [
            "The final selection criteria have been published.",
            "The new cohort will be larger.",
            "Mentor feedback was reviewed.",
            "The internship programme was expanded."
          ],
          "explanation": "The passage explicitly states they have not been published. Each other claim is directly supported."
        }
      },
      {
        "id": "apt-08-o6",
        "description": "After a 25% rise and a 20% decline, revenue is INR 2000. Find the original revenue.",
        "answer": {
          "kind": "choice",
          "choices": [
            "INR 1,800",
            "INR 2,000",
            "INR 2,200",
            "INR 2,400"
          ],
          "expected": "INR 2,000",
          "explanation": "Original value = final value ÷ product of both change factors. Calculation: 2000 ÷ ((1+25 ÷ 100) × (1-20 ÷ 100)) = INR 2,000."
        },
        "hint": {
          "explanation": "Reverse the multipliers, not the percentages.",
          "code": ""
        }
      },
      {
        "id": "apt-08-o7",
        "description": "A pool contains 8 designers and 5 engineers. How many unordered committees of three contain at least one engineer?",
        "answer": {
          "kind": "choice",
          "choices": [
            "207",
            "253",
            "230",
            "276"
          ],
          "expected": "230",
          "explanation": "Ways = all three-person committees − all-designer committees. Calculation: (8+5) × (8+5-1) × (8+5-2) ÷ 6-8 × (8-1) × (8-2) ÷ 6 = 230."
        },
        "hint": {
          "explanation": "Use complement counting and divide ordered triples by six.",
          "code": ""
        }
      },
      {
        "id": "apt-08-o8",
        "description": "Machine A takes 12 hours, B takes 24. A works alone for 4 hours; both then finish together. Find remaining joint time, rounded to two decimals.",
        "answer": {
          "kind": "choice",
          "choices": [
            "4.33 hours",
            "6.33 hours",
            "7.33 hours",
            "5.33 hours"
          ],
          "expected": "5.33 hours",
          "explanation": "Time = remaining fraction ÷ combined rate. Calculation: round((1-4 ÷ 12) ÷ (1 ÷ 12+1 ÷ 24) × 100) ÷ 100 = 5.33 hours."
        },
        "hint": {
          "explanation": "Find A's initial work before adding rates.",
          "code": ""
        }
      },
      {
        "id": "apt-08-o9",
        "description": "Only projects with both tests and documentation qualify. A project lacks documentation but passes tests. What follows?",
        "hint": {
          "explanation": "An AND condition fails when either requirement fails.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "It does not qualify.",
          "choices": [
            "It qualifies.",
            "It does not qualify.",
            "It may qualify under the stated rule.",
            "All documented projects qualify."
          ],
          "explanation": "Both necessary conditions are required; documentation is absent."
        }
      },
      {
        "id": "apt-08-o10",
        "description": "A study finds a correlation between practice time and test scores. Which statement is justified?",
        "hint": {
          "explanation": "Separate association from evidence of cause.",
          "code": ""
        },
        "answer": {
          "kind": "choice",
          "expected": "Higher practice time is associated with scores in the study.",
          "choices": [
            "More practice necessarily causes higher scores.",
            "All high scorers practice equally.",
            "Higher practice time is associated with scores in the study.",
            "Correlation rules out other factors."
          ],
          "explanation": "Correlation establishes association, not causation."
        }
      }
    ]
  }
];
