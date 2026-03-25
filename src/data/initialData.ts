import type { Note, Tag, Template } from '../store/types';

export const INITIAL_TAGS: Tag[] = [
  {
    id: 'tag_001',
    name: 'product',
    aliases: ['product-management', 'pm'],
    parentId: null,
    children: ['tag_002'],
    color: '#E8A949',
  },
  {
    id: 'tag_002',
    name: 'roadmap',
    aliases: ['planning'],
    parentId: 'tag_001',
    children: [],
    color: '#E8A949',
  },
  {
    id: 'tag_003',
    name: 'design',
    aliases: ['ux', 'ui'],
    parentId: null,
    children: ['tag_004'],
    color: '#7C9EE8',
  },
  {
    id: 'tag_004',
    name: 'typography',
    aliases: ['fonts', 'type'],
    parentId: 'tag_003',
    children: [],
    color: '#7C9EE8',
  },
  {
    id: 'tag_005',
    name: 'journal',
    aliases: ['diary', 'log'],
    parentId: null,
    children: [],
    color: '#78C99A',
  },
  {
    id: 'tag_006',
    name: 'portfolio',
    aliases: ['showcase', 'work'],
    parentId: null,
    children: [],
    color: '#C97BCE',
  },
  {
    id: 'tag_007',
    name: 'research',
    aliases: ['study', 'analysis'],
    parentId: null,
    children: [],
    color: '#E88A7C',
  },
  {
    id: 'tag_008',
    name: 'engineering',
    aliases: ['dev', 'code'],
    parentId: null,
    children: [],
    color: '#7CC9C0',
  },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note_001',
    title: 'Product Roadmap Q1 2025',
    content: `## Goals
- Launch MVP by end of January
- Onboard 100 beta users
- Ship core tagging feature
- Integrate AI enhancement

## Key Milestones
1. Week 1-2: Core editor + note CRUD
2. Week 3-4: Tagging system
3. Week 5-6: AI integration (Gemini)
4. Week 7-8: Search + command palette

## Risks
- API rate limits on Gemini free tier
- Editor performance with large notes
- User adoption curve`,
    contentHiFi: `## Strategic Goals for Q1 2025

Our primary objective for Q1 is to establish a strong foundation for the Moorfa-Notes platform by successfully launching the Minimum Viable Product (MVP) and validating core assumptions through real user feedback.

### Primary Objectives

**User Acquisition**
We aim to onboard 100 qualified beta users by the end of Q1, prioritizing early adopters from the knowledge worker and developer communities who will provide meaningful feedback on core workflows.

**Feature Delivery**
The quarter is structured around four key workstreams:
- Core note-taking infrastructure with rich text support
- Hierarchical tagging system with AI-powered suggestions
- Gemini API integration for content enhancement
- Full-text search with command palette interface

### Milestone Timeline

| Week | Focus Area | Deliverable |
|------|-----------|-------------|
| 1–2 | Core Editor | Note CRUD, markdown rendering |
| 3–4 | Tagging System | Hierarchical tags, aliases |
| 5–6 | AI Integration | Gemini paraphrase & tag suggestion |
| 7–8 | Search & Discovery | Command palette, full-text search |

### Risk Assessment

- **API Constraints**: Gemini free tier rate limits may impact AI feature availability during high-traffic periods. Mitigation: implement request queuing and graceful degradation.
- **Performance**: Large note bodies (>10,000 words) may impact editor responsiveness. Mitigation: virtual rendering and progressive loading.
- **Adoption**: Cold-start problem for new users. Mitigation: pre-populated templates and guided onboarding flow.`,
    tags: ['tag_001', 'tag_002'],
    backlinks: ['note_002'],
    createdAt: '2025-02-10T08:00:00Z',
    updatedAt: '2025-02-28T14:22:00Z',
    isDeleted: false,
    templateId: null,
    moduleId: 'moorfa_core',
    versions: [
      {
        id: 'v_001_1',
        timestamp: '2025-02-10T08:00:00Z',
        type: 'lofi',
        snapshot: '## Goals\n- Launch MVP\n- Onboard 100 users',
        label: 'Initial draft',
      },
      {
        id: 'v_001_2',
        timestamp: '2025-02-28T14:22:00Z',
        type: 'hifi',
        snapshot: '## Strategic Goals for Q1 2025...',
        label: 'AI Enhanced',
      },
    ],
  },
  {
    id: 'note_002',
    title: 'Editorial Design System',
    content: `## Typography Scale

Using Playfair Display for editorial headings — it brings a refined, literary weight to the interface.

### Heading Hierarchy
- **H1**: Playfair Display 32px / weight 700
- **H2**: Playfair Display 24px / weight 600
- **Body**: Plus Jakarta Sans 16px / weight 400
- **Code**: JetBrains Mono 14px / weight 400

## Color System

\`\`\`css
--mn-bg: #0E0E10;
--mn-surface: #16161A;
--mn-amber: #E8A949;
--mn-text: #F0EDE8;
\`\`\`

See also: [[Product Roadmap Q1 2025]]`,
    contentHiFi: null,
    tags: ['tag_003', 'tag_004'],
    backlinks: [],
    createdAt: '2025-02-12T10:30:00Z',
    updatedAt: '2025-02-25T16:45:00Z',
    isDeleted: false,
    templateId: null,
    moduleId: 'moorfa_core',
    coverImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format',
    versions: [
      {
        id: 'v_002_1',
        timestamp: '2025-02-12T10:30:00Z',
        type: 'lofi',
        snapshot: '## Typography Scale\nUsing Playfair Display...',
        label: 'Initial notes',
      },
    ],
  },
  {
    id: 'note_003',
    title: 'Weekly Reflection — Feb 24',
    content: `## What went well
- Shipped the note list UI
- Had great clarity session on AI features
- Read 3 chapters of "The Design of Everyday Things"

## What to improve
- Need better focus blocks in the morning
- Too many context switches

## Intentions for next week
- Ship the editor toolbar
- Read papers on knowledge graphs
- 30 min daily writing practice

## Gratitude
Grateful for the team's energy and the quiet mornings with good coffee.`,
    contentHiFi: null,
    tags: ['tag_005'],
    backlinks: [],
    createdAt: '2025-02-24T20:00:00Z',
    updatedAt: '2025-02-24T21:30:00Z',
    isDeleted: false,
    templateId: 'tpl_002',
    moduleId: 'moorfa_journal',
    versions: [
      {
        id: 'v_003_1',
        timestamp: '2025-02-24T20:00:00Z',
        type: 'lofi',
        snapshot: '## What went well\n- Shipped the note list UI...',
        label: 'Evening reflection',
      },
    ],
  },
  {
    id: 'note_004',
    title: 'Moorfa-Notes: AI Architecture',
    content: `## Gemini Integration Plan

### Client AI Service
- \`enhanceNote(content)\` from \`src/lib/aiService.ts\` — Rewrite low-fi notes into high-fidelity markdown
- \`suggestTags(content, existingTags)\` from \`src/lib/aiService.ts\` — Suggest 3-5 relevant tags

### Model Setup
- \`src/lib/gemini.ts\` initializes \`GoogleGenerativeAI\` using \`PUBLIC_GEMINI_API_KEY\`
- Default model: \`gemini-1.5-flash\`
- UI integration lives in \`src/components/ai/AIEnhancePanel.tsx\`

### Prompt Engineering

\`\`\`typescript
const ENHANCE_PROMPT = \`
You are an expert note-taking assistant.
Transform rough notes into well-structured markdown.
Preserve all key information.
Return ONLY the enhanced markdown.
\`;
\`\`\`

### Rate Limiting Strategy
Use exponential backoff with jitter:

\`\`\`typescript
const delay = Math.min(1000 * 2 ** attempt + Math.random() * 1000, 30000);
\`\`\`

## Math Example
$$E = mc^2$$

The energy-mass equivalence formula underpins all our understanding of information density in knowledge systems.`,
    contentHiFi: null,
    tags: ['tag_001', 'tag_008'],
    backlinks: [],
    createdAt: '2025-02-20T09:00:00Z',
    updatedAt: '2025-02-26T11:00:00Z',
    isDeleted: false,
    templateId: null,
    moduleId: 'moorfa_core',
    versions: [
      {
        id: 'v_004_1',
        timestamp: '2025-02-20T09:00:00Z',
        type: 'lofi',
        snapshot: '## Gemini Integration Plan\n...',
        label: 'Architecture draft',
      },
    ],
  },
  {
    id: 'note_005',
    title: 'Portfolio: Moorfa Brand Identity',
    content: `## Project Overview

A comprehensive brand identity system for Moorfa — a knowledge management platform designed for researchers, writers, and builders.

## Design Principles

**Clarity** — Every element serves a purpose. No decoration for decoration's sake.

**Editorial Weight** — Typography-forward design inspired by literary magazines and premium publications.

**Dark & Focused** — An interface that disappears, leaving only the content.

## Deliverables
- Logo system (wordmark + icon)
- Color palette (dark + light modes)
- Typography scale
- Component library (100+ components)
- Motion system
- Brand guidelines (48 pages)

## Outcome
The brand was received with strong positive feedback from the community, cited for its distinctive editorial aesthetic and clear visual hierarchy.`,
    contentHiFi: null,
    tags: ['tag_006', 'tag_003'],
    backlinks: [],
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-02-10T14:00:00Z',
    isDeleted: false,
    templateId: null,
    moduleId: 'moorfa_portfolio',
    coverImage: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&auto=format',
    versions: [],
  },
  {
    id: 'note_006',
    title: 'Research: Knowledge Graph Patterns',
  content: `## Overview

Knowledge graphs represent entities and their relationships. For a note-taking app, this means:
- Notes are nodes
- Links between notes are edges
- Tags form clusters

## Patterns I'm Studying

### 1. Zettelkasten Method
Permanent notes → Literature notes → Fleeting notes

### 2. PARA Method
Projects → Areas → Resources → Archives

### 3. LYT (Linking Your Thinking)
MOC (Maps of Content) as navigation hubs

## Implementation Ideas
- Backlinks panel in note editor
- Graph visualization view (future feature)
- Tag hierarchy as knowledge taxonomy`,
  contentHiFi: null,
  tags: ['tag_007', 'tag_001'],
  backlinks: [],
  createdAt: '2025-02-18T15:00:00Z',
  updatedAt: '2025-02-22T10:00:00Z',
  isDeleted: false,
  templateId: null,
  moduleId: 'moorfa_core',
  versions: [],
  },
{
  id: 'note_007',
    title: 'Deleted Draft: Old Feature Spec',
      content: `## Old Feature Spec (Deprecated)

This was an old approach we decided not to pursue.`,
        contentHiFi: null,
          tags: [],
            backlinks: [],
              createdAt: '2025-01-20T12:00:00Z',
                updatedAt: '2025-01-25T09:00:00Z',
                  isDeleted: true,
                    templateId: null,
                      moduleId: 'moorfa_core',
                        versions: [],
  },
];

export const INITIAL_TEMPLATES: Template[] = [
  {
    id: 'tpl_001',
    name: 'Meeting Notes',
    description: 'Capture attendees, agenda, and action items',
    moduleId: 'moorfa_core',
    icon: '👥',
    content: `## Meeting: [Title]

**Date**: ${new Date().toLocaleDateString()}
**Attendees**: 

---

## Agenda

1. 
2. 
3. 

---

## Discussion Notes

### Topic 1


### Topic 2


---

## Action Items

- [ ] @person — Task description — Due: 
- [ ] @person — Task description — Due: 

---

## Next Meeting
`,
  },
  {
    id: 'tpl_002',
    name: 'Weekly Reflection',
    description: 'Review your week with intention',
    moduleId: 'moorfa_journal',
    icon: '📅',
    content: `## Weekly Reflection — Week of [Date]

## What went well


## What to improve


## Key learnings


## Intentions for next week


## Gratitude

`,
  },
  {
    id: 'tpl_003',
    name: 'Research Note',
    description: 'Structure your research and findings',
    moduleId: 'moorfa_core',
    icon: '🔬',
    content: `## Research: [Topic]

**Source**: 
**Date**: ${new Date().toLocaleDateString()}

---

## Key Question


## Summary


## Key Findings

1. 
2. 
3. 

## Evidence & Quotes

> 

## My Analysis


## Open Questions

- 
- 

## Related Notes

`,
  },
  {
    id: 'tpl_004',
    name: 'Portfolio Entry',
    description: 'Document a project for your portfolio',
    moduleId: 'moorfa_portfolio',
    icon: '🎨',
    content: `## Project: [Name]

**Role**: 
**Duration**: 
**Tools**: 

---

## Overview


## Challenge


## Approach


## Deliverables

- 
- 

## Outcome


## Reflections

`,
  },
  {
    id: 'tpl_005',
    name: 'Quick Brain Dump',
    description: 'Capture raw thoughts fast',
    moduleId: 'moorfa_core',
    icon: '⚡',
    content: `## Brain Dump — ${new Date().toLocaleDateString()}

`,
  },
];
