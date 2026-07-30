import natural from 'natural';

const roleKeywords: Record<string, string[]> = {
  'Software Engineer': [
    'react', 'node', 'javascript', 'typescript', 'java', 'python', 'c++',
    'algorithms', 'data structures', 'system design', 'aws', 'docker', 'kubernetes',
    'git', 'ci/cd', 'agile', 'rest', 'graphql', 'sql', 'nosql', 'microservices'
  ],
  'Data Scientist': [
    'python', 'r', 'sql', 'machine learning', 'deep learning', 'pandas', 'numpy',
    'scikit-learn', 'tensorflow', 'pytorch', 'statistics', 'data visualization',
    'tableau', 'powerbi', 'nlp', 'computer vision', 'predictive modeling'
  ],
  'Product Manager': [
    'product strategy', 'roadmap', 'agile', 'scrum', 'user research', 'a/b testing',
    'jira', 'confluence', 'go-to-market', 'kpis', 'metrics', 'stakeholder management',
    'cross-functional', 'wireframing', 'user stories'
  ],
  'Data Analyst': [
    'sql', 'excel', 'python', 'r', 'tableau', 'powerbi', 'data visualization',
    'statistics', 'a/b testing', 'data cleaning', 'dashboards', 'reporting'
  ],
  'Frontend Developer': [
    'html', 'css', 'javascript', 'typescript', 'react', 'vue', 'angular',
    'tailwind', 'sass', 'webpack', 'vite', 'responsive design', 'accessibility',
    'ui/ux', 'state management', 'redux'
  ],
  'Backend Developer': [
    'node.js', 'python', 'java', 'go', 'c#', 'ruby', 'sql', 'postgresql', 'mongodb',
    'redis', 'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'microservices', 'apis'
  ]
};

const companyBiases: Record<string, { multiplier: number, bonusKeywords: string[] }> = {
  'Google': {
    multiplier: 1.1,
    bonusKeywords: ['algorithms', 'scale', 'distributed systems', 'data structures', 'optimization']
  },
  'Amazon': {
    multiplier: 1.05,
    bonusKeywords: ['leadership', 'ownership', 'deliver results', 'metrics', 'scale', 'aws']
  },
  'Microsoft': {
    multiplier: 1.0,
    bonusKeywords: ['azure', 'enterprise', 'c#', '.net', 'collaboration', 'typescript']
  },
  'TCS': {
    multiplier: 0.9,
    bonusKeywords: ['java', 'spring boot', 'oracle', 'agile', 'consulting', 'delivery']
  },
  'Infosys': {
    multiplier: 0.9,
    bonusKeywords: ['java', 'j2ee', 'sql', 'sdlc', 'client', 'support']
  },
  'Accenture': {
    multiplier: 0.95,
    bonusKeywords: ['consulting', 'transformation', 'cloud', 'strategy', 'agile']
  }
};

export function calculateATSScore(resumeText: string, jobRole: string, company: string): number {
  const tokenizer = new natural.WordTokenizer();
  const textTokens = tokenizer.tokenize(resumeText.toLowerCase()) || [];
  
  // Create a frequency map of resume words
  const wordFreq: Record<string, number> = {};
  textTokens.forEach(token => {
    wordFreq[token] = (wordFreq[token] || 0) + 1;
  });

  const targetKeywords = roleKeywords[jobRole] || roleKeywords['Software Engineer'];
  const companyBonus = companyBiases[company] || { multiplier: 1.0, bonusKeywords: [] };

  let matchedKeywords = 0;
  let bonusMatched = 0;

  targetKeywords.forEach(keyword => {
    // simple check if the keyword exists in the text
    if (resumeText.toLowerCase().includes(keyword.toLowerCase())) {
      matchedKeywords++;
    }
  });

  companyBonus.bonusKeywords.forEach(keyword => {
    if (resumeText.toLowerCase().includes(keyword.toLowerCase())) {
      bonusMatched++;
    }
  });

  // Base score out of 80 based on core keywords
  let baseScore = (matchedKeywords / targetKeywords.length) * 80;
  
  // Bonus score out of 20 based on company specific keywords
  let bonusScore = (bonusMatched / Math.max(1, companyBonus.bonusKeywords.length)) * 20;

  let totalScore = (baseScore + bonusScore) * companyBonus.multiplier;

  // Formatting penalty: If resume is too short, penalize
  if (textTokens.length < 200) {
    totalScore -= 15;
  }

  // Cap at 100 and format
  return Math.max(0, Math.min(100, Math.round(totalScore)));
}
