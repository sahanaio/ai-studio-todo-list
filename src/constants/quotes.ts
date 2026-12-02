import { Category, Priority } from '../types/todo';

export interface MotivationalQuote {
  text: string;
  author: string;
}

export const MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  {
    text: 'Small, thoughtful progress every day builds into extraordinary momentum.',
    author: 'Vellum Journal',
  },
  {
    text: 'Clarity comes from engagement, not thought alone. Pick one gentle step and begin.',
    author: 'Marie Forleo',
  },
  {
    text: 'Focus is a matter of deciding what things you are not going to do today.',
    author: 'John Carmack',
  },
  {
    text: 'You do not have to see the whole staircase—just take the first step with care.',
    author: 'Martin Luther King Jr.',
  },
  {
    text: 'Calm mind, clear priorities, unhurried execution.',
    author: 'Vellum Studio',
  },
  {
    text: 'How we spend our days is, of course, how we spend our lives.',
    author: 'Annie Dillard',
  },
  {
    text: 'Done with intention is infinitely better than perfect left undone.',
    author: 'Sheryl Sandberg',
  },
  {
    text: 'Protect your quiet hours; they are where your finest work takes shape.',
    author: 'Cal Newport',
  },
];

export const CATEGORIES: Category[] = [
  'Personal',
  'College',
  'Work',
  'Shopping',
  'Others',
];

export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];

export const CATEGORY_STYLES: Record<
  Category,
  {
    description: string;
    accentHex: string;
    darkAccentHex: string;
    surfaceTint: string;
    darkSurfaceTint: string;
  }
> = {
  Personal: {
    description: 'Daily routines, wellness, home, and personal milestones.',
    accentHex: '#8C62B5',
    darkAccentHex: '#B89EE8',
    surfaceTint: '#F2ECFA',
    darkSurfaceTint: '#292238',
  },
  College: {
    description: 'Lectures, assignments, exam prep, and study notes.',
    accentHex: '#6D54B5',
    darkAccentHex: '#A792E8',
    surfaceTint: '#EDE9F8',
    darkSurfaceTint: '#242038',
  },
  Work: {
    description: 'Client deliverables, meetings, sprints, and reviews.',
    accentHex: '#B85D78',
    darkAccentHex: '#E594AA',
    surfaceTint: '#F9ECF0',
    darkSurfaceTint: '#34222B',
  },
  Shopping: {
    description: 'Groceries, household essentials, and gift lists.',
    accentHex: '#A36D54',
    darkAccentHex: '#D8A38C',
    surfaceTint: '#F8EFEA',
    darkSurfaceTint: '#312520',
  },
  Others: {
    description: 'Errands, miscellaneous ideas, and uncategorized items.',
    accentHex: '#6D657A',
    darkAccentHex: '#AEA5BC',
    surfaceTint: '#F1EEF4',
    darkSurfaceTint: '#282430',
  },
};

export const PRIORITY_ORDER: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};
