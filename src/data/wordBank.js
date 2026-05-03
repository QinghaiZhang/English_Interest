/**
 * 儿童英语拼写拼图词库
 * 按主题分类，按字母长度自动分级
 * 每个单词: word(英文), translation(中文), emoji(提示图标), hint(例句提示)
 *
 * 难度分级:
 *   Level 1 (3-4字母): 简单入门
 *   Level 2 (5-6字母): 中等进阶
 *   Level 3 (7+字母):  高级挑战
 */

const wordBank = [
  // ===== 动物 Animals =====
  { word: "cat", translation: "猫", emoji: "🐱", hint: "A pet that says meow.", category: "animals" },
  { word: "dog", translation: "狗", emoji: "🐕", hint: "Man's best friend.", category: "animals" },
  { word: "pig", translation: "猪", emoji: "🐷", hint: "This animal likes mud.", category: "animals" },
  { word: "cow", translation: "奶牛", emoji: "🐄", hint: "Gives us milk.", category: "animals" },
  { word: "bee", translation: "蜜蜂", emoji: "🐝", hint: "Makes honey.", category: "animals" },
  { word: "ant", translation: "蚂蚁", emoji: "🐜", hint: "Very small and hard-working.", category: "animals" },
  { word: "bat", translation: "蝙蝠", emoji: "🦇", hint: "Flies at night.", category: "animals" },
  { word: "fox", translation: "狐狸", emoji: "🦊", hint: "Clever orange animal.", category: "animals" },
  { word: "lion", translation: "狮子", emoji: "🦁", hint: "King of the jungle.", category: "animals" },
  { word: "bear", translation: "熊", emoji: "🐻", hint: "Big animal that loves honey.", category: "animals" },
  { word: "bird", translation: "鸟", emoji: "🐦", hint: "Has wings and can fly.", category: "animals" },
  { word: "duck", translation: "鸭子", emoji: "🦆", hint: "Says quack quack.", category: "animals" },
  { word: "fish", translation: "鱼", emoji: "🐟", hint: "Lives in water.", category: "animals" },
  { word: "frog", translation: "青蛙", emoji: "🐸", hint: "Jumps and says ribbit.", category: "animals" },
  { word: "wolf", translation: "狼", emoji: "🐺", hint: "Howls at the moon.", category: "animals" },
  { word: "zebra", translation: "斑马", emoji: "🦓", hint: "Has black and white stripes.", category: "animals" },
  { word: "tiger", translation: "老虎", emoji: "🐯", hint: "Big orange cat with black stripes.", category: "animals" },
  { word: "panda", translation: "熊猫", emoji: "🐼", hint: "From China, loves bamboo.", category: "animals" },
  { word: "rabbit", translation: "兔子", emoji: "🐰", hint: "Has long ears.", category: "animals" },
  { word: "monkey", translation: "猴子", emoji: "🐵", hint: "Loves bananas and climbing trees.", category: "animals" },
  { word: "elephant", translation: "大象", emoji: "🐘", hint: "Biggest land animal.", category: "animals" },
  { word: "dolphin", translation: "海豚", emoji: "🐬", hint: "Smart animal in the ocean.", category: "animals" },
  { word: "penguin", translation: "企鹅", emoji: "🐧", hint: "Cannot fly but swims well.", category: "animals" },
  { word: "giraffe", translation: "长颈鹿", emoji: "🦒", hint: "Has a very long neck.", category: "animals" },

  // ===== 颜色 Colors =====
  { word: "red", translation: "红色", emoji: "❤️", hint: "Color of apples and fire.", category: "colors" },
  { word: "blue", translation: "蓝色", emoji: "💙", hint: "Color of the sky.", category: "colors" },
  { word: "pink", translation: "粉色", emoji: "🌸", hint: "Color of flowers.", category: "colors" },
  { word: "gold", translation: "金色", emoji: "🏆", hint: "Very shiny yellow metal.", category: "colors" },
  { word: "green", translation: "绿色", emoji: "💚", hint: "Color of grass and leaves.", category: "colors" },
  { word: "black", translation: "黑色", emoji: "⬛", hint: "Darkest color, like night.", category: "colors" },
  { word: "white", translation: "白色", emoji: "⬜", hint: "Color of snow and clouds.", category: "colors" },
  { word: "brown", translation: "棕色", emoji: "🤎", hint: "Color of chocolate.", category: "colors" },
  { word: "orange", translation: "橙色", emoji: "🍊", hint: "A color and also a fruit.", category: "colors" },
  { word: "purple", translation: "紫色", emoji: "💜", hint: "Mix of red and blue.", category: "colors" },
  { word: "yellow", translation: "黄色", emoji: "💛", hint: "Color of the sun and bananas.", category: "colors" },
  { word: "silver", translation: "银色", emoji: "🥈", hint: "Shiny gray metal.", category: "colors" },

  // ===== 数字 Numbers =====
  { word: "one", translation: "一", emoji: "1️⃣", hint: "The first number.", category: "numbers" },
  { word: "two", translation: "二", emoji: "2️⃣", hint: "One plus one.", category: "numbers" },
  { word: "six", translation: "六", emoji: "6️⃣", hint: "Half of twelve.", category: "numbers" },
  { word: "ten", translation: "十", emoji: "🔟", hint: "Two hands full of fingers.", category: "numbers" },
  { word: "first", translation: "第一", emoji: "🥇", hint: "Number one in a race.", category: "numbers" },
  { word: "seven", translation: "七", emoji: "7️⃣", hint: "A lucky number.", category: "numbers" },
  { word: "three", translation: "三", emoji: "3️⃣", hint: "One, two, ___.", category: "numbers" },
  { word: "eight", translation: "八", emoji: "8️⃣", hint: "Looks like two zeros on top of each other.", category: "numbers" },

  // ===== 家庭 Family =====
  { word: "mom", translation: "妈妈", emoji: "👩", hint: "Loves you most.", category: "family" },
  { word: "dad", translation: "爸爸", emoji: "👨", hint: "Strong and protective.", category: "family" },
  { word: "baby", translation: "宝宝", emoji: "👶", hint: "Youngest in the family.", category: "family" },
  { word: "king", translation: "国王", emoji: "👑", hint: "Ruler of a kingdom.", category: "family" },
  { word: "queen", translation: "王后", emoji: "👸", hint: "King's wife.", category: "family" },
  { word: "sister", translation: "姐妹", emoji: "👧", hint: "Female sibling.", category: "family" },
  { word: "mother", translation: "母亲", emoji: "👩‍👧", hint: "Another word for mom.", category: "family" },
  { word: "father", translation: "父亲", emoji: "👨‍👧", hint: "Another word for dad.", category: "family" },
  { word: "family", translation: "家庭", emoji: "🏠", hint: "People who live together and love each other.", category: "family" },

  // ===== 食物 Food =====
  { word: "egg", translation: "鸡蛋", emoji: "🥚", hint: "Comes from a chicken.", category: "food" },
  { word: "nut", translation: "坚果", emoji: "🥜", hint: "Small crunchy snack.", category: "food" },
  { word: "pie", translation: "派", emoji: "🥧", hint: "Dessert with crust.", category: "food" },
  { word: "jam", translation: "果酱", emoji: "🍓", hint: "Spread on bread.", category: "food" },
  { word: "rice", translation: "米饭", emoji: "🍚", hint: "Main food in Asia.", category: "food" },
  { word: "cake", translation: "蛋糕", emoji: "🎂", hint: "Birthday dessert.", category: "food" },
  { word: "candy", translation: "糖果", emoji: "🍬", hint: "Sweet treat kids love.", category: "food" },
  { word: "apple", translation: "苹果", emoji: "🍎", hint: "A day one keeps the doctor away.", category: "food" },
  { word: "bread", translation: "面包", emoji: "🍞", hint: "Made from flour.", category: "food" },
  { word: "juice", translation: "果汁", emoji: "🧃", hint: "Drink made from fruit.", category: "food" },
  { word: "pizza", translation: "披萨", emoji: "🍕", hint: "Italian round food with cheese.", category: "food" },
  { word: "grape", translation: "葡萄", emoji: "🍇", hint: "Used to make wine.", category: "food" },
  { word: "cheese", translation: "奶酪", emoji: "🧀", hint: "Made from milk.", category: "food" },
  { word: "burger", translation: "汉堡", emoji: "🍔", hint: "Fast food sandwich.", category: "food" },
  { word: "banana", translation: "香蕉", emoji: "🍌", hint: "Yellow and curved fruit.", category: "food" },
  { word: "cookie", translation: "饼干", emoji: "🍪", hint: "Sweet baked treat.", category: "food" },
  { word: "chicken", translation: "鸡肉/鸡", emoji: "🍗", hint: "Popular meat.", category: "food" },
  { word: "pancake", translation: "煎饼", emoji: "🥞", hint: "Flat round breakfast food.", category: "food" },
  { word: "sandwich", translation: "三明治", emoji: "🥪", hint: "Food between bread.", category: "food" },
  { word: "chocolate", translation: "巧克力", emoji: "🍫", hint: "Sweet brown candy.", category: "food" },
  { word: "spaghetti", translation: "意大利面", emoji: "🍝", hint: "Long noodles.", category: "food" },
  { word: "strawberry", translation: "草莓", emoji: "🍓", hint: "Red fruit with seeds outside.", category: "food" },
  { word: "breakfast", translation: "早餐", emoji: "🌅", hint: "First meal of the day.", category: "food" },

  // ===== 身体 Body =====
  { word: "eye", translation: "眼睛", emoji: "👁️", hint: "Two of these help you see.", category: "body" },
  { word: "ear", translation: "耳朵", emoji: "👂", hint: "Helps you hear sounds.", category: "body" },
  { word: "arm", translation: "手臂", emoji: "💪", hint: "You have two for lifting things.", category: "body" },
  { word: "leg", translation: "腿", emoji: "🦵", hint: "Used for walking and running.", category: "body" },
  { word: "toe", translation: "脚趾", emoji: "🦶", hint: "Five on each foot.", category: "body" },
  { word: "face", translation: "脸", emoji: "😊", hint: "Front part of your head.", category: "body" },
  { word: "hair", translation: "头发", emoji: "💇", hint: "On top of your head.", category: "body" },
  { word: "hand", translation: "手", emoji: "✋", hint: "You have ten fingers on these.", category: "body" },
  { word: "mouth", translation: "嘴巴", emoji: "👄", hint: "Used for eating and speaking.", category: "body" },
  { word: "teeth", translation: "牙齿", emoji: "🦷", hint: "White and used for chewing.", category: "body" },
  { word: "finger", translation: "手指", emoji: "🤌", hint: "You have ten of these.", category: "body" },
  { word: "stomach", translation: "胃/肚子", emoji: "🤢", hint: "Food goes here after eating.", category: "body" },
  { word: "shoulder", translation: "肩膀", emoji: "💪", hint: "Connects arm to body.", category: "body" },

  // ===== 自然 Nature =====
  { word: "sun", translation: "太阳", emoji: "☀️", hint: "Gives us light and warmth.", category: "nature" },
  { word: "moon", translation: "月亮", emoji: "🌙", hint: "Shines at night.", category: "nature" },
  { word: "star", translation: "星星", emoji: "⭐", hint: "Twinkles in the sky.", category: "nature" },
  { word: "tree", translation: "树", emoji: "🌳", hint: "Tall plant with leaves.", category: "nature" },
  { word: "rain", translation: "雨", emoji: "🌧️", hint: "Water falling from clouds.", category: "nature" },
  { word: "snow", translation: "雪", emoji: "❄️", hint: "Frozen rain, white and cold.", category: "nature" },
  { word: "wind", translation: "风", emoji: "💨", hint: "Moving air you can feel.", category: "nature" },
  { word: "fire", translation: "火", emoji: "🔥", hint: "Hot and bright.", category: "nature" },
  { word: "river", translation: "河流", emoji: "🏞️", hint: "Water flowing to the sea.", category: "nature" },
  { word: "ocean", translation: "海洋", emoji: "🌊", hint: "Very large body of salt water.", category: "nature" },
  { word: "cloud", translation: "云", emoji: "☁️", hint: "White fluffy thing in the sky.", category: "nature" },
  { word: "flower", translation: "花朵", emoji: "🌺", hint: "Colorful and smells nice.", category: "nature" },
  { word: "island", translation: "岛屿", emoji: "🏝️", hint: "Land surrounded by water.", category: "nature" },
  { word: "forest", translation: "森林", emoji: "🌲", hint: "Many trees together.", category: "nature" },
  { word: "mountain", translation: "山", emoji: "⛰️", hint: "Very tall land form.", category: "nature" },
  { word: "rainbow", translation: "彩虹", emoji: "🌈", hint: "Seven colors after rain.", category: "nature" },
  { word: "weather", translation: "天气", emoji: "🌤️", hint: "Sunny or rainy outside?", category: "nature" },

  // ===== 动作/动词 Actions =====
  { word: "run", translation: "跑", emoji: "🏃", hint: "Move fast on feet.", category: "actions" },
  { word: "swim", translation: "游泳", emoji: "🏊", hint: "Move through water.", category: "actions" },
  { word: "jump", translation: "跳", emoji: "🦘", hint: "Go up into the air.", category: "actions" },
  { word: "sing", translation: "唱歌", emoji: "🎤", hint: "Make music with your voice.", category: "actions" },
  { word: "dance", translation: "跳舞", emoji: "💃", hint: "Move your body to music.", category: "actions" },
  { word: "draw", translation: "画画", emoji: "🎨", hint: "Make art with a pencil.", category: "actions" },
  { word: "read", translation: "阅读", emoji: "📖", hint: "Look at words in a book.", category: "actions" },
  { word: "walk", translation: "走路", emoji: "🚶", hint: "Move slowly on feet.", category: "actions" },
  { word: "talk", translation: "说话", emoji: "💬", hint: "Use words to communicate.", category: "actions" },
  { word: "think", translation: "思考", emoji: "🤔", hint: "Use your brain.", category: "actions" },
  { word: "write", translation: "写字", emoji: "✍️", hint: "Put words on paper.", category: "actions" },
  { word: "laugh", translation: "笑", emoji: "😂", hint: "Sound when something is funny.", category: "actions" },
  { word: "listen", translation: "听", emoji: "👂", hint: "Pay attention to sounds.", category: "actions" },
  { word: "cook", translation: "烹饪", emoji: "👨‍🍳", hint: "Make food in the kitchen.", category: "actions" },
  { word: "clean", translation: "打扫", emoji: "🧹", hint: "Make something tidy.", category: "actions" },
  { word: "climb", translation: "攀爬", emoji: "🧗", hint: "Go up something.", category: "actions" },
  { word: "fly", translation: "飞", emoji: "🪁", hint: "Birds and planes do this.", category: "actions" },

  // ===== 学科/学习 School =====
  { word: "pen", translation: "钢笔", emoji: "🖋️", hint: "For writing.", category: "school" },
  { word: "map", translation: "地图", emoji: "🗺️", hint: "Shows you where to go.", category: "school" },
  { word: "book", translation: "书", emoji: "📚", hint: "Full of stories.", category: "school" },
  { word: "desk", translation: "课桌", emoji: "🪑", hint: "You sit at this in school.", category: "school" },
  { word: "music", translation: "音乐", emoji: "🎵", hint: "Art of sound.", category: "school" },
  { word: "paint", translation: "颜料", emoji: "🎨", hint: "Colorful liquid for art.", category: "school" },
  { word: "ruler", translation: "尺子", emoji: "📏", hint: "Measures length.", category: "school" },
  { word: "pencil", translation: "铅笔", emoji: "✏️", hint: "Writing tool with an eraser.", category: "school" },
  { word: "school", translation: "学校", emoji: "🏫", hint: "Place where you learn.", category: "school" },
  { word: "garden", translation: "花园", emoji: "🌻", hint: "Place to grow flowers.", category: "school" },
  { word: "letter", translation: "字母/信", emoji: "✉️", hint: "Part of a word, or mail.", category: "school" },
  { word: "planet", translation: "星球", emoji: "🪐", hint: "Earth is one.", category: "school" },

  // ===== 其他常见词 Common =====
  { word: "toy", translation: "玩具", emoji: "🧸", hint: "Kids play with this.", category: "common" },
  { word: "box", translation: "盒子", emoji: "📦", hint: "Used to hold things.", category: "common" },
  { word: "key", translation: "钥匙", emoji: "🔑", hint: "Opens a lock.", category: "common" },
  { word: "ball", translation: "球", emoji: "⚽", hint: "Round toy for games.", category: "common" },
  { word: "boat", translation: "船", emoji: "⛵", hint: "Floats on water.", category: "common" },
  { word: "door", translation: "门", emoji: "🚪", hint: "Enter a room through this.", category: "common" },
  { word: "game", translation: "游戏", emoji: "🎮", hint: "Something fun to play.", category: "common" },
  { word: "home", translation: "家", emoji: "🏡", hint: "Where you live.", category: "common" },
  { word: "gift", translation: "礼物", emoji: "🎁", hint: "Given on birthdays.", category: "common" },
  { word: "clock", translation: "时钟", emoji: "🕐", hint: "Tells you the time.", category: "common" },
  { word: "candle", translation: "蜡烛", emoji: "🕯️", hint: "Gives light and melts.", category: "common" },
  { word: "friend", translation: "朋友", emoji: "🤝", hint: "Someone you like.", category: "common" },
  { word: "happy", translation: "开心", emoji: "😊", hint: "Feeling good inside.", category: "common" },
  { word: "dream", translation: "梦想", emoji: "💭", hint: "What you see when sleeping.", category: "common" },
  { word: "bridge", translation: "桥", emoji: "🌉", hint: "Crosses over water.", category: "common" },
  { word: "castle", translation: "城堡", emoji: "🏰", hint: "Where a king lives.", category: "common" },
  { word: "rocket", translation: "火箭", emoji: "🚀", hint: "Goes to space.", category: "common" },
  { word: "raincoat", translation: "雨衣", emoji: "🧥", hint: "Wear this in the rain.", category: "common" },
  { word: "sunshine", translation: "阳光", emoji: "☀️", hint: "Light and warmth from the sun.", category: "common" },
  { word: "butterfly", translation: "蝴蝶", emoji: "🦋", hint: "Beautiful flying insect.", category: "common" },
];

/**
 * 根据难度等级获取对应长度的单词列表
 * Level 1: 3-4 字母 (简单)
 * Level 2: 5-6 字母 (中等)
 * Level 3: 7+ 字母  (困难)
 */
function getWordsByLevel(level) {
  const minLen = level === 1 ? 3 : level === 2 ? 5 : 7;
  const maxLen = level === 1 ? 4 : level === 2 ? 6 : 99;
  return wordBank.filter((w) => w.word.length >= minLen && w.word.length <= maxLen);
}

/**
 * 从指定等级随机取一个单词（排除已用过的）
 */
export function getRandomWord(level, usedIds = new Set()) {
  const pool = getWordsByLevel(level).filter((w) => !usedIds.has(w.word));
  if (pool.length === 0) {
    // 当前等级用完了，从全部词库中找未使用的
    const fallback = wordBank.filter((w) => !usedIds.has(w.word));
    if (fallback.length === 0) return null;
    return fallback[Math.floor(Math.random() * fallback.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * 打乱字母顺序（Fisher-Yates 洗牌）
 */
export function shuffleLetters(word) {
  const letters = word.split("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  // 如果打乱后和原词一样（短词概率高），重新打乱
  if (letters.join("") === word && word.length > 1) {
    return shuffleLetters(word);
  }
  return letters;
}

/** 获取难度标签 */
export function getLevelLabel(level) {
  if (level === 1) return { text: "简单", emoji: "⭐", color: "#52c41a" };
  if (level === 2) return { text: "中等", emoji: "⭐⭐", color: "#faad14" };
  return { text: "困难", emoji: "⭐⭐⭐", color: "#ff4d4f" };
}

/** 完整词库导出 */
export default wordBank;

/** 词库统计信息 */
export function getWordBankStats() {
  return {
    total: wordBank.length,
    level1: wordBank.filter((w) => w.word.length >= 3 && w.word.length <= 4).length,
    level2: wordBank.filter((w) => w.word.length >= 5 && w.word.length <= 6).length,
    level3: wordBank.filter((w) => w.word.length >= 7).length,
    categories: [...new Set(wordBank.map((w) => w.category))],
  };
}
