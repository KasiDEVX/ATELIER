export interface Objective {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface Resource {
  title: string;
  description: string;
  type: 'notes' | 'docs' | 'examples' | 'tips';
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string; // e.g., '25 Min' or '42 Min'
  rewardXp: number;
  state: 'done' | 'active' | 'locked';
  chapter: string; // e.g., 'Chapter 1 of 3'
  breadcrumb: string[];
  objectives: Objective[];
  resources: Resource[];
  unlockTitle?: string;
}

export const quests: Quest[] = [
  {
    id: 'semantic-structure',
    title: 'Semantic structure',
    description: 'Master document outline, sectioning elements, heading hierarchy, and semantic landmark roles.',
    longDescription: 'Learn to construct clear document outlines using HTML5 semantic tags like header, nav, main, section, article, and footer. Discover how screen readers parse these sections to construct accessibility trees.',
    difficulty: 'Beginner',
    estimatedTime: '25 Minutes',
    rewardXp: 120,
    state: 'done',
    chapter: 'Chapter 1 of 3',
    breadcrumb: ['Overview', 'HTML Foundations', 'Semantic Structure'],
    objectives: [
      { id: 'sem-1', text: 'Choose correct outer container elements', isCompleted: true },
      { id: 'sem-2', text: 'Use proper heading nesting hierarchy', isCompleted: true },
      { id: 'sem-3', text: 'Apply landmark roles for assistive tech', isCompleted: true },
      { id: 'sem-4', text: 'Implement main navigation container', isCompleted: true },
    ],
    resources: [
      { title: 'Lesson Notes', description: 'HTML5 sectioning outline and container guidelines.', type: 'notes' },
      { title: 'Documentation', description: 'W3C HTML Living Standard specifications.', type: 'docs' },
      { title: 'Examples', description: 'Semantic layouts comparing bad vs. good layouts.', type: 'examples' },
      { title: 'Mentor Tips', description: 'How screen readers interact with landmarks.', type: 'tips' },
    ],
    unlockTitle: 'Semantic Forms'
  },
  {
    id: 'accessible-forms',
    title: 'Accessible forms',
    description: 'Learn semantic form construction, labels, validation, accessibility patterns, and keyboard navigation.',
    longDescription: 'Master the construction of robust form controls. Apply semantic elements, explicit labels, state properties, error validation patterns, and ensure complete keyboard navigability for standard inputs.',
    difficulty: 'Intermediate',
    estimatedTime: '42 Minutes',
    rewardXp: 180,
    state: 'active',
    chapter: 'Chapter 2 of 3',
    breadcrumb: ['Overview', 'HTML Foundations', 'Accessible Forms'],
    objectives: [
      { id: 'acc-1', text: 'Create semantic form structure', isCompleted: true },
      { id: 'acc-2', text: 'Add labels and accessibility attributes', isCompleted: true },
      { id: 'acc-3', text: 'Implement validation', isCompleted: true },
      { id: 'acc-4', text: 'Ensure keyboard navigation', isCompleted: true },
    ],
    resources: [
      { title: 'Lesson Notes', description: 'Form outline, label associations, and validation tips.', type: 'notes' },
      { title: 'Documentation', description: 'WAI-ARIA Authoring Practices for forms and inputs.', type: 'docs' },
      { title: 'Examples', description: 'Accessible validation states and live error examples.', type: 'examples' },
      { title: 'Mentor Tips', description: 'Managing focus states during submission.', type: 'tips' },
    ],
    unlockTitle: 'Boss Quest'
  },
  {
    id: 'responsive-layouts',
    title: 'Responsive layout',
    description: 'Build a fluid, responsive layout that adapts gracefully across viewport sizes using CSS Grid and Flexbox.',
    longDescription: 'Construct complex layouts using CSS Grid and Flexbox. Master media queries, responsive typography scales, responsive images, dynamic flex wrapping, and maintaining alignment on all screens.',
    difficulty: 'Advanced',
    estimatedTime: '60 Minutes',
    rewardXp: 240,
    state: 'locked',
    chapter: 'Chapter 3 of 3',
    breadcrumb: ['Overview', 'HTML Foundations', 'Responsive Layout'],
    objectives: [
      { id: 'res-1', text: 'Define responsive grid templates', isCompleted: false },
      { id: 'res-2', text: 'Handle viewport resize events', isCompleted: false },
      { id: 'res-3', text: 'Build mobile retracting navigation menu', isCompleted: false },
      { id: 'res-4', text: 'Implement fluid typographic scales', isCompleted: false },
    ],
    resources: [
      { title: 'Lesson Notes', description: 'Grid vs. Flexbox rules and viewport layout practices.', type: 'notes' },
      { title: 'Documentation', description: 'CSS Grid Layout specifications on MDN.', type: 'docs' },
      { title: 'Examples', description: 'Responsive layouts built using mobile-first practices.', type: 'examples' },
      { title: 'Mentor Tips', description: 'Preventing layout shifts on dynamic image load.', type: 'tips' },
    ],
    unlockTitle: 'Level XVI Unlock'
  }
];
