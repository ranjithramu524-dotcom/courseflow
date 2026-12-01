const buildTest = ({ title, skillArea, difficulty, durationMinutes, description, items }) => ({
  title,
  skillArea,
  difficulty,
  durationMinutes,
  description,
  questions: items.map(([question, options, correctIndex, explanation]) => ({
    question,
    options,
    correctIndex,
    explanation,
  })),
});

module.exports = { buildTest };
