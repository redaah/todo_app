import type { LabelColour } from '../../services/database'

// The sample 'Product launch' board shown on the very first visit. Due dates are offsets in
// days from today. It always has an overdue card outside the last column ('Finalize pricing
// page', Urgent), a due-today card, cards with no date, and an over-limit column (In progress).
// F5's e2e test hardcodes these titles and offsets: change both together.

export interface SampleLabel {
  name: string
  colour: LabelColour
}

export interface SampleCard {
  title: string
  labelNames: string[]
  dueInDays: number | null
  description?: string
  checklist?: { text: string; done: boolean }[]
}

export interface SampleColumn {
  name: string
  cardLimit: number | null
  cards: SampleCard[]
}

export const SAMPLE_BOARD_NAME = 'Product launch'

export const SAMPLE_LABELS: SampleLabel[] = [
  { name: 'Design', colour: 'purple' },
  { name: 'Engineering', colour: 'blue' },
  { name: 'Marketing', colour: 'orange' },
  { name: 'Urgent', colour: 'red' },
  { name: 'Docs', colour: 'yellow' },
]

export const SAMPLE_COLUMNS: SampleColumn[] = [
  {
    name: 'Backlog',
    cardLimit: null,
    cards: [
      {
        title: 'Plan launch webinar',
        labelNames: ['Marketing'],
        dueInDays: null,
        description: 'Pick a date, a host and three demo stories.',
      },
      { title: 'Collect beta testimonials', labelNames: ['Marketing'], dueInDays: 9 },
      { title: 'Translate onboarding emails', labelNames: ['Docs'], dueInDays: null },
    ],
  },
  {
    name: 'To do',
    cardLimit: 4,
    cards: [
      {
        title: 'Write press release',
        labelNames: ['Marketing'],
        dueInDays: 2,
        checklist: [
          { text: 'Draft', done: true },
          { text: 'Legal review', done: false },
          { text: 'Send to agency', done: false },
        ],
      },
      { title: 'Design social media kit', labelNames: ['Design'], dueInDays: 5 },
      { title: 'Update pricing FAQ', labelNames: ['Docs'], dueInDays: null },
    ],
  },
  {
    name: 'In progress',
    cardLimit: 3,
    cards: [
      {
        title: 'Finalize pricing page',
        labelNames: ['Engineering', 'Urgent'],
        dueInDays: -1,
        checklist: [
          { text: 'Copy approved', done: true },
          { text: 'Stripe plans set up', done: true },
          { text: 'Test on mobile', done: false },
        ],
      },
      { title: 'Record product demo video', labelNames: ['Design', 'Marketing'], dueInDays: 0 },
      { title: 'Fix sign-up email bug', labelNames: ['Engineering', 'Urgent'], dueInDays: 1 },
      { title: 'Prepare launch-day runbook', labelNames: ['Engineering'], dueInDays: null },
    ],
  },
  {
    name: 'Review',
    cardLimit: 2,
    cards: [{ title: 'Landing page hero copy', labelNames: ['Docs', 'Marketing'], dueInDays: 3 }],
  },
  {
    name: 'Done',
    cardLimit: null,
    cards: [
      { title: 'Choose launch date', labelNames: [], dueInDays: -6 },
      {
        title: 'Set up analytics dashboard',
        labelNames: ['Engineering'],
        dueInDays: null,
        checklist: [
          { text: 'Events defined', done: true },
          { text: 'Dashboard shared', done: true },
        ],
      },
    ],
  },
]
