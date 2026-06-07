/**
 * Quiz Question Bank for English Interest
 * Each question: { question, options[4], correctIndex, category }
 *
 * Categories: vocabulary, grammar, comprehension, reading
 */

const quizBank = [
  // ===== Existing 4 Questions (Migrated) =====
  {
    question: 'Which sentence means "我今天学了 20 个单词"?',
    options: ["Today I learned 20 new words.", "Today I played 20 new games.", "Today I watched 20 movies.", "Today I cleaned 20 rooms."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'Choose the best expression for "坚持".',
    options: ["keep going", "sleep early", "open the window", "wash dishes"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Complete the sentence: "I was tired ___ finished my homework."',
    options: ["but", "or", "so", "if"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Which sentence talks about listening difficulty?',
    options: ["I still could not understand everything, but I finished it.", "I ate a burger after school.", "My toy is under the desk.", "The cat sleeps on the sofa."],
    correctIndex: 0,
    category: "comprehension"
  },

  // ===== Vocabulary Questions (15 total, 11 new) =====
  {
    question: 'Which word means "美丽的"?',
    options: ["beautiful", "ugly", "sad", "angry"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Choose the word for "聪明的"?',
    options: ["smart", "silly", "tired", "hungry"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Which word means "大的"?',
    options: ["big", "small", "short", "thin"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'What is the English word for "快乐的"?',
    options: ["happy", "sad", "angry", "scared"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Which word means "快速的"?',
    options: ["fast", "slow", "old", "new"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Choose the word for "冷的"?',
    options: ["cold", "hot", "warm", "cool"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Which word means "容易的"?',
    options: ["easy", "hard", "busy", "free"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'What is the English word for "高的"?',
    options: ["tall", "short", "fat", "thin"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Which word means "好的"?',
    options: ["good", "bad", "wrong", "old"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Choose the word for "热的"?',
    options: ["hot", "cold", "cool", "warm"],
    correctIndex: 0,
    category: "vocabulary"
  },
  {
    question: 'Which word means "新的"?',
    options: ["new", "old", "young", "fast"],
    correctIndex: 0,
    category: "vocabulary"
  },

  // ===== Grammar Questions (15 total, 11 new) =====
  {
    question: 'Choose the correct sentence:',
    options: ["She is reading a book.", "She reading a book.", "She are reading a book.", "She read a book now."],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Which is the correct past tense of "go"?',
    options: ["went", "goed", "gone", "goes"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Complete: "I ___ to school every day."',
    options: ["go", "goes", "going", "went"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Which sentence is correct?',
    options: ["They are playing football.", "They is playing football.", "They playing football.", "They are play football."],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Choose the correct plural form of "child":',
    options: ["children", "childs", "childes", "child"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Which is correct?',
    options: ["I have two dogs.", "I has two dogs.", "I having two dogs.", "I am having two dogs."],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Complete: "___ you like pizza?"',
    options: ["Do", "Does", "Are", "Is"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Which sentence uses the correct article?',
    options: ["I saw an elephant.", "I saw a elephant.", "I saw an elephants.", "I saw elephant."],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Choose the correct comparative: "This book is ___ than that one."',
    options: ["more interesting", "interesting", "most interesting", "interestinger"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Which is the correct superlative of "good"?',
    options: ["best", "better", "goodest", "most good"],
    correctIndex: 0,
    category: "grammar"
  },
  {
    question: 'Complete: "If I ___ rich, I would travel the world."',
    options: ["were", "was", "am", "be"],
    correctIndex: 0,
    category: "grammar"
  },

  // ===== Sentence Comprehension (15 total, 11 new) =====
  {
    question: `What does this sentence mean: "It's raining cats and dogs."?`,
    options: [`It's raining heavily.`, "Cats and dogs are falling.", `It's a sunny day.`, "The weather is cold."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'Which sentence expresses future plan?',
    options: ["I am going to visit my grandma tomorrow.", "I visited my grandma yesterday.", "I am visiting my grandma now.", "I visit my grandma every week."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'What does "break a leg" mean?',
    options: ["Good luck!", "Break your leg.", "Run fast.", "Be careful."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'Which sentence shows possibility?',
    options: ["It might rain tomorrow.", "It rained yesterday.", "It is raining now.", "It rains every day."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'What is the main idea: "I love reading books because they teach me new things."?',
    options: ["The person enjoys learning from books.", "The person hates reading.", "The person writes books.", "The person sells books."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'Which sentence is a request?',
    options: ["Can you help me, please?", "I can help you.", "You help me.", "Helping is good."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'What does this mean: "The early bird catches the worm."?',
    options: ["Early risers have an advantage.", "Birds eat worms.", "Worms are fast.", "Sleeping late is good."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'Which sentence expresses obligation?',
    options: ["You must wear a seatbelt.", "You can wear a seatbelt.", "You wearing a seatbelt.", "Seatbelt is important."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'What does "piece of cake" mean in this sentence: "The test was a piece of cake."?',
    options: ["Very easy", "Very hard", "Very delicious", "Very long"],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'Which sentence shows contrast?',
    options: ["Although it was raining, we played outside.", "It was raining and we played outside.", "Because it was raining, we played outside.", "It was raining, so we played outside."],
    correctIndex: 0,
    category: "comprehension"
  },
  {
    question: 'What is the tone of this sentence: "Oh great, another homework assignment."?',
    options: ["Sarcastic", "Excited", "Sad", "Angry"],
    correctIndex: 0,
    category: "comprehension"
  },

  // ===== Reading Comprehension (9 questions) =====
  {
    question: 'Read: "Tom gets up at 7 AM every day. He eats breakfast at 7:30 AM. Then he goes to school at 8 AM." What time does Tom eat breakfast?',
    options: ["7:30 AM", "7:00 AM", "8:00 AM", "6:30 AM"],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "Lisa loves animals. She has two cats, three dogs, and one rabbit. She wants to be a vet when she grows up." How many pets does Lisa have?',
    options: ["Six", "Five", "Three", "Two"],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "The library is open from 9 AM to 5 PM on weekdays. On weekends, it opens at 10 AM and closes at 4 PM." When does the library close on Saturdays?',
    options: ["4:00 PM", "5:00 PM", "9:00 AM", "10:00 AM"],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "Mike is taller than John. John is taller than Peter. Peter is shorter than Mike." Who is the tallest?',
    options: ["Mike", "John", "Peter", "They are the same height."],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "Water boils at 100 degrees Celsius. It freezes at 0 degrees Celsius." At what temperature does water freeze?',
    options: ["0°C", "100°C", "50°C", "32°C"],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "Emma likes apples, but she doesn\'t like oranges. Her brother likes oranges, but he doesn\'t like apples. They both like bananas." Which fruit does Emma like?',
    options: ["Apples and bananas", "Only apples", "Only oranges", "Oranges and bananas"],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "The green shirt costs $15. The blue shirt costs $20. The red shirt is the most expensive at $25." Which shirt is the cheapest?',
    options: ["Green shirt", "Blue shirt", "Red shirt", "They cost the same."],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "Sarah went to the park. She played on the swing. Then she ate ice cream. Finally, she went home." What did Sarah do last?',
    options: ["Went home", "Played on the swing", "Ate ice cream", "Went to the park"],
    correctIndex: 0,
    category: "reading"
  },
  {
    question: 'Read: "Birds have feathers. Fish have scales. Mammals have fur or hair." Which animal has fur?',
    options: ["Dog", "Eagle", "Shark", "Lizard"],
    correctIndex: 0,
    category: "reading"
  }
];

/**
 * Get random quiz questions
 * @param {number} count - Number of questions to return (default 10)
 * @returns {Array} Random subset of questions
 */
export function getRandomQuiz(count = 10) {
  const shuffled = [...quizBank].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Get questions by category
 * @param {string} category - Category name
 * @returns {Array} Filtered questions
 */
export function getQuizByCategory(category) {
  return quizBank.filter(q => q.category === category);
}

/**
 * Validate all questions in the bank
 * @returns {Object} Validation result { valid: boolean, errors: Array }
 */
export function validateQuizBank() {
  const errors = [];
  
  quizBank.forEach((q, index) => {
    if (!q.question || typeof q.question !== 'string') {
      errors.push(`Question ${index}: Missing or invalid "question" field`);
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`Question ${index}: "options" must be an array of 4 items`);
    }
    if (!q.options.every(opt => typeof opt === 'string')) {
      errors.push(`Question ${index}: All options must be strings`);
    }
    if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 3) {
      errors.push(`Question ${index}: "correctIndex" must be 0-3`);
    }
    if (!q.category || typeof q.category !== 'string') {
      errors.push(`Question ${index}: Missing or invalid "category" field`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors,
    totalQuestions: quizBank.length
  };
}

export default quizBank;
