export const APP_NAME = 'AI Documentation Maintainer';
export const APP_SUBTITLE = 'Keep your documentation automatically synchronized with your codebase.';

export const LANDING_FEATURES = [
  {
    title: 'Automated Sync',
    description: 'Listen to commit events and pull requests. Automatically scan code diffs to determine if documentation needs an update.',
    iconName: 'RefreshCw',
  },
  {
    title: 'AI Document Generation',
    description: 'Using advanced LLMs, generate complete API guides, architecture references, and detailed READMEs directly from your source files.',
    iconName: 'Sparkles',
  },
  {
    title: 'Coverage Monitoring',
    description: 'Visualize the documentation coverage across all repositories. Spot outdated sections, broken reference links, and missing guides instantly.',
    iconName: 'Activity',
  },
  {
    title: 'Deep Code Analysis',
    description: 'Analyze function signatures, classes, comments, and project structures to generate accurate documentation that matches production reality.',
    iconName: 'Code',
  },
  {
    title: 'Commit Timeline Integration',
    description: 'Track how each documentation file evolves alongside commit updates, with easy rollbacks and change logs generated on the fly.',
    iconName: 'GitBranch',
  },
  {
    title: 'Standard Compliance',
    description: 'Enforce documentation structures like standard CONTRIBUTING, CHANGELOG, ARCHITECTURE, and OpenAPI/Swagger API specs.',
    iconName: 'ShieldCheck',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Connect GitHub Account',
    description: 'Authenticate with GitHub with a single click. Select the specific repositories you want our AI model to maintain.',
  },
  {
    step: '02',
    title: 'Set Documentation Rules',
    description: 'Choose which documentation files to monitor (e.g., README.md, API.md). Configure custom system prompts to match your team style.',
  },
  {
    step: '03',
    title: 'Code and Push Changes',
    description: 'Work naturally in your IDE. Every push triggers our automated engine, analyzing your new additions and refactoring files.',
  },
  {
    step: '04',
    title: 'AI Updates and Pull Requests',
    description: 'AI detects modified functions, endpoints, or setup parameters, drafting documentation and submitting updates instantly.',
  },
];

export const MOCK_USER_ID = 'user_gh_12948123';
export const MOCK_USER_NAME = 'Sarah Jenkins';
export const MOCK_USER_LOGIN = 'sarah_jenkins_dev';
export const MOCK_USER_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces';
