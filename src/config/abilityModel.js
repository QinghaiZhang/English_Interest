export const ABILITY_DIMENSIONS = [
  'vocabulary',
  'grammar',
  'comprehension',
  'writing',
  'listening',
  'speaking',
];

export const MAX_MASTERY_LEVEL = 5;

export function createEmptyAbilityModel(memberId) {
  const dimensions = {};
  for (const dim of ABILITY_DIMENSIONS) {
    dimensions[dim] = 0;
  }
  return {
    memberId,
    overallScore: 0,
    dimensions,
    topics: {},
    updatedAt: null,
  };
}

function calculateDimensionScore(topics, dimension) {
  const dimTopics = Object.values(topics).filter((t) => t.dimension === dimension);
  if (dimTopics.length === 0) return 0;
  let totalCorrect = 0;
  let totalAttempts = 0;
  for (const t of dimTopics) {
    totalCorrect += t.correctCount;
    totalAttempts += t.totalCount;
  }
  if (totalAttempts === 0) return 0;
  return (totalCorrect / totalAttempts) * 100;
}

function calculateOverall(dimensions) {
  const values = Object.values(dimensions).filter((v) => v > 0);
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function recordAnswer(model, topic, dimension, isCorrect) {
  const existing = model.topics[topic];

  const newCorrectCount = (existing?.correctCount || 0) + (isCorrect ? 1 : 0);
  const newTotalCount = (existing?.totalCount || 0) + 1;

  let newStreak;
  let newLevel;
  if (isCorrect) {
    newStreak = (existing?.streak || 0) + 1;
  } else {
    newStreak = 0;
  }

  // Level increases by 1 every 3 consecutive correct, max MAX_MASTERY_LEVEL
  if (isCorrect && newStreak > 0 && newStreak % 3 === 0) {
    newLevel = Math.min((existing?.level || 0) + 1, MAX_MASTERY_LEVEL);
  } else {
    newLevel = existing?.level || (isCorrect ? 1 : 0);
  }

  // Ensure minimum level of 1 after first correct answer
  if (isCorrect && newLevel < 1) {
    newLevel = 1;
  }

  const newTopicRecord = {
    topic,
    dimension,
    correctCount: newCorrectCount,
    totalCount: newTotalCount,
    lastCorrect: isCorrect ? new Date().toISOString() : existing?.lastCorrect || null,
    lastAttempt: new Date().toISOString(),
    streak: newStreak,
    level: newLevel,
  };

  const newTopics = { ...model.topics, [topic]: newTopicRecord };

  // Recalculate dimension scores
  const newDimensions = { ...model.dimensions };
  newDimensions[dimension] = calculateDimensionScore(newTopics, dimension);

  // Recalculate overall score
  const newOverallScore = calculateOverall(newDimensions);

  return {
    ...model,
    overallScore: newOverallScore,
    dimensions: newDimensions,
    topics: newTopics,
    updatedAt: new Date().toISOString(),
  };
}

export function getTopicMastery(model, topic) {
  const record = model.topics[topic];
  if (!record) return null;
  return {
    accuracy: record.totalCount > 0 ? record.correctCount / record.totalCount : 0,
    level: record.level,
    streak: record.streak,
    total: record.totalCount,
  };
}

export function getWeakTopics(model, threshold = 0.5) {
  const weak = [];
  for (const [topicName, record] of Object.entries(model.topics)) {
    if (record.totalCount === 0) continue;
    const accuracy = record.correctCount / record.totalCount;
    if (accuracy < threshold) {
      weak.push({ topic: topicName, accuracy });
    }
  }
  weak.sort((a, b) => a.accuracy - b.accuracy);
  return weak.map((w) => w.topic);
}

export function getStrongTopics(model, threshold = 0.8) {
  const strong = [];
  for (const [topicName, record] of Object.entries(model.topics)) {
    if (record.totalCount < 2) continue;
    const accuracy = record.correctCount / record.totalCount;
    if (accuracy >= threshold) {
      strong.push(topicName);
    }
  }
  return strong;
}

export function serializeAbilityModel(model) {
  return JSON.stringify(model);
}

export function deserializeAbilityModel(jsonStr) {
  if (!jsonStr || typeof jsonStr !== 'string') return null;
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.memberId || !parsed.topics) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function calculateOverallScore(model) {
  return model.overallScore;
}
