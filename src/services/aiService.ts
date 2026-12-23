import { generateContent, generateMultimodalContent } from './gemini';
import type { MCQQuestion } from '@/types';

export interface ParsedSummary {
  mainConcept: string;
  keyTakeaways: string[];
  vocabulary: { term: string; definition: string }[];
  actionItems: string[];
  raw: string;
}

export function parseStructuredSummary(rawMarkdown: string): ParsedSummary {
  const result: ParsedSummary = {
    mainConcept: '',
    keyTakeaways: [],
    vocabulary: [],
    actionItems: [],
    raw: rawMarkdown,
  };

  if (!rawMarkdown) return result;

  // Split by headers or labeled boxes
  const sections = rawMarkdown.split(/\n(?=#{1,3}\s+|[A-Z\s\d]+:|\*\*[0-9]+\.)/g);

  for (const section of sections) {
    const trimmed = section.trim();
    const lower = trimmed.toLowerCase();

    if (
      lower.includes('main concept') ||
      lower.includes('overview') ||
      (lower.includes('1.') && lower.includes('concept'))
    ) {
      result.mainConcept = trimmed.replace(/^#{1,3}\s+[^\n]+\n?/, '').trim();
    } else if (
      lower.includes('takeaway') ||
      lower.includes('key point') ||
      (lower.includes('2.') && lower.includes('takeaway'))
    ) {
      const body = trimmed.replace(/^#{1,3}\s+[^\n]+\n?/, '');
      const bullets = body
        .split('\n')
        .map((l) => l.replace(/^[-*•\d.]+\s+/, '').trim())
        .filter((l) => l.length > 0);
      if (bullets.length > 0) result.keyTakeaways = bullets;
    } else if (
      lower.includes('vocab') ||
      lower.includes('term') ||
      (lower.includes('3.') && lower.includes('vocab'))
    ) {
      const body = trimmed.replace(/^#{1,3}\s+[^\n]+\n?/, '');
      const lines = body.split('\n').filter((l) => l.trim().length > 0);
      for (const line of lines) {
        const clean = line.replace(/^[-*•\d.]+\s+/, '').trim();
        const colonIdx = clean.indexOf(':');
        const dashIdx = clean.indexOf(' - ');
        const splitIdx = colonIdx !== -1 ? colonIdx : dashIdx;
        if (splitIdx !== -1) {
          const term = clean.slice(0, splitIdx).replace(/\*\*/g, '').trim();
          const def = clean.slice(splitIdx + (colonIdx !== -1 ? 1 : 3)).trim();
          if (term && def) {
            result.vocabulary.push({ term, definition: def });
            continue;
          }
        }
        if (clean.length > 0) {
          result.vocabulary.push({ term: clean.replace(/\*\*/g, ''), definition: '' });
        }
      }
    } else if (
      lower.includes('action') ||
      lower.includes('step') ||
      lower.includes('recommend') ||
      (lower.includes('4.') && lower.includes('action'))
    ) {
      const body = trimmed.replace(/^#{1,3}\s+[^\n]+\n?/, '');
      const items = body
        .split('\n')
        .map((l) => l.replace(/^[-*•\d.]+(\s*\[[ xX]\])?\s+/, '').trim())
        .filter((l) => l.length > 0);
      if (items.length > 0) result.actionItems = items;
    }
  }

  // Fallback if headers were non-standard
  if (!result.mainConcept && !result.keyTakeaways.length) {
    result.mainConcept = rawMarkdown;
  }

  return result;
}

export interface WrittenQuestionItem {
  id: string;
  question: string;
}

export interface ExtractedTopicGroup {
  id: string;
  name: string;
  expanded: boolean;
  subtopics: { id: string; name: string; checked: boolean }[];
}

export interface TestAnalysisResult {
  rawFeedback: string;
  estimatedScore?: number;
  totalQuestions?: number;
  weakSpots?: string[];
  recommendations?: string[];
}

export interface ScheduleDayItem {
  dayNumber: number;
  date?: string;
  title: string;
  focusArea: string;
  tasks: string[];
  hours: number;
}

export type SummaryFormatType =
  | 'bullet_points'
  | 'one_page'
  | 'detailed_notes'
  | 'bullets'
  | '1page'
  | 'detailed';

export type AcademicDepthType =
  | 'beginner'
  | 'standard'
  | 'deep_technical'
  | 'deep';

/**
 * Builds a dynamic prompt for the Gemini AI model based on
 * user-selected format and academic depth variables.
 */
export function buildSummarizerPrompt(params: {
  format: SummaryFormatType;
  depth: AcademicDepthType;
  extraTask?: string;
  sourceText?: string;
}): string {
  const { format, depth, extraTask, sourceText } = params;

  // 1. Format variations
  let formatInstruction = '';
  switch (format) {
    case 'bullet_points':
    case 'bullets':
      formatInstruction = `FORMAT SPECIFICATION — CLEAN, PUNCHY BULLET POINTS:
- Format the output primarily as clean, punchy bullet points without lengthy narrative paragraphs.
- Under Key Takeaways, supply 8-12 high-impact, actionable bullet points emphasizing core facts and definitions.
- Keep explanations crisp, direct, and scannable.`;
      break;

    case 'one_page':
    case '1page':
      formatInstruction = `FORMAT SPECIFICATION — 1-PAGE EXECUTIVE BRIEFING:
- Structure as a concise 1-page executive summary block with key highlighted terms in bold.
- Use tight, compact summary paragraphs and clear section headings.
- Deliver an executive-level overview that can be digested thoroughly in under 2 minutes.`;
      break;

    case 'detailed_notes':
    case 'detailed':
    default:
      formatInstruction = `FORMAT SPECIFICATION — STRUCTURED IN-DEPTH STUDY NOTES:
- Provide structured, comprehensive, and in-depth study notes with clear headers and full conceptual explanations.
- Detail the underlying mechanics, historical/theoretical context, bolded vocabulary terms with full definitions, and an actionable next-steps checklist.`;
      break;
  }

  // 2. Academic Depth variations
  let depthInstruction = '';
  switch (depth) {
    case 'beginner':
      depthInstruction = `ACADEMIC DEPTH & TONE — BEGINNER LEVEL:
- Use simple, accessible everyday language, intuitive analogies, and plain English suitable for high school or introductory learners.
- Avoid dense academic jargon; clearly explain any foundational concepts from first principles.`;
      break;

    case 'standard':
      depthInstruction = `ACADEMIC DEPTH & TONE — STANDARD ACADEMIC LEVEL:
- Use balanced high school and undergraduate collegiate-level academic vocabulary.
- Maintain a structured, professional, and clear scholarly tone.`;
      break;

    case 'deep_technical':
    case 'deep':
    default:
      depthInstruction = `ACADEMIC DEPTH & TONE — DEEP TECHNICAL & SCHOLARLY LEVEL:
- Use advanced analytical terminology, deep academic/scientific theory, and comprehensive critical evaluations.
- Explore granular nuances, underlying mechanisms, edge cases, and theoretical implications with collegiate research-grade rigor.`;
      break;
  }

  return `Act as an expert academic study assistant. Provide a structured summary of the following text including:
1. Main Concept Summary
2. Key Takeaways (bullet points)
3. Important Vocabulary/Terms
4. Action Items & Study Next Steps

${formatInstruction}

${depthInstruction}

REQUIRED STRUCTURAL HEADINGS:
## 1. Main Concept Summary
## 2. Key Takeaways
## 3. Important Vocabulary / Terms
## 4. Action Items & Next Steps

Formatting rules:
- Bold all key terms and important concepts (**Term**: Definition).
- Present Key Takeaways as clear bullet points (- ...).
- Present Action Items as concrete, actionable study tasks (- [ ] ...).
${extraTask ? `\nADDITIONAL INSTRUCTION:\n${extraTask}` : ''}
${sourceText ? `\nSOURCE MATERIAL:\n${sourceText}` : ''}`;
}

/**
 * AI Service for ClarifyX
 * Handles structured generation for Study Tests, Summaries, and Schedules.
 */
export const aiService = {
  /**
   * Generates MCQ or Written test questions from topics and uploaded content
   */
  async generateQuestions(params: {
    mode: 'online-mcq' | 'online-written' | 'offline';
    numQuestions: number;
    topic?: string;
    resourceText?: string;
    educationLevel?: 'school' | 'college';
    academicContext?: string;
  }): Promise<{
    mcqQuestions: MCQQuestion[];
    writtenQuestions: WrittenQuestionItem[];
  }> {
    const { mode, numQuestions, topic, resourceText, academicContext } = params;
    const isMCQ = mode === 'online-mcq' || mode === 'offline';

    const prompt = isMCQ
      ? `Generate ${numQuestions} high quality multiple-choice questions for academic study.
${topic ? `Topic/Subject: ${topic}` : ''}
${academicContext ? `Academic Level: ${academicContext}` : ''}
${resourceText ? `Source Material Reference: ${resourceText}` : ''}

Respond with ONLY a valid JSON object matching this schema, no surrounding markdown fences:
{
  "questions": [
    {
      "id": "q1",
      "question": "Clear, precise academic question text here?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctIndex": 0
    }
  ]
}`
      : `Generate ${numQuestions} comprehensive written-answer questions for academic study.
${topic ? `Topic/Subject: ${topic}` : ''}
${academicContext ? `Academic Level: ${academicContext}` : ''}
${resourceText ? `Source Material Reference: ${resourceText}` : ''}

Respond with ONLY a valid JSON object matching this schema, no surrounding markdown fences:
{
  "questions": [
    {
      "id": "q1",
      "question": "In-depth analytical or conceptual question text here?"
    }
  ]
}`;

    try {
      const raw = await generateContent(prompt);
      const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Could not parse JSON response from AI.');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error('AI response did not contain a questions array.');
      }

      if (isMCQ) {
        const mcqQuestions: MCQQuestion[] = parsed.questions.map((q: any, i: number) => ({
          id: q.id || `q_${Date.now()}_${i}`,
          question: q.question || `Question ${i + 1}`,
          options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['True', 'False', 'Not Applicable', 'None of the above'],
          correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
        }));
        return { mcqQuestions, writtenQuestions: [] };
      } else {
        const writtenQuestions: WrittenQuestionItem[] = parsed.questions.map((q: any, i: number) => ({
          id: q.id || `qw_${Date.now()}_${i}`,
          question: q.question || `Question ${i + 1}`,
        }));
        return { mcqQuestions: [], writtenQuestions };
      }
    } catch (err) {
      console.warn('AI generation fell back to structured templates:', err);
      // Fallback questions if offline / mock mode
      if (isMCQ) {
        const mockMCQs: MCQQuestion[] = Array.from({ length: numQuestions }, (_, i) => ({
          id: `fallback_mcq_${i + 1}`,
          question: `Key concept question #${i + 1} regarding ${topic || 'core fundamentals'}: What is the primary characteristic?`,
          options: [
            `Standard defining property of ${topic || 'the concept'}`,
            'Inverse reactionary factor',
            'Secondary dependent variable',
            'None of the above',
          ],
          correctIndex: 0,
        }));
        return { mcqQuestions: mockMCQs, writtenQuestions: [] };
      } else {
        const mockWritten: WrittenQuestionItem[] = Array.from({ length: numQuestions }, (_, i) => ({
          id: `fallback_written_${i + 1}`,
          question: `Describe and analyze the key principles of ${topic || 'the assigned material'} in detail, giving relevant examples.`,
        }));
        return { mcqQuestions: [], writtenQuestions: mockWritten };
      }
    }
  },

  /**
   * Auto-extracts hierarchical topics and subtopics from raw text
   */
  async extractTopics(resourceText: string): Promise<ExtractedTopicGroup[]> {
    const prompt = `Analyze the following academic text and extract the key topic clusters and subtopics.
Respond with ONLY a valid JSON object matching this schema, no surrounding markdown:
{
  "topics": [
    {
      "name": "Cluster Name",
      "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3"]
    }
  ]
}

Source text:
${resourceText}`;

    try {
      const raw = await generateContent(prompt);
      const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsed.topics)) {
          return parsed.topics.map((t: any, idx: number) => ({
            id: `tg_${Date.now()}_${idx}`,
            name: t.name || `Topic ${idx + 1}`,
            expanded: idx === 0,
            subtopics: Array.isArray(t.subtopics)
              ? t.subtopics.map((st: string, sidx: number) => ({
                  id: `st_${Date.now()}_${idx}_${sidx}`,
                  name: st,
                  checked: true,
                }))
              : [{ id: `st_${Date.now()}_${idx}_0`, name: 'Core concepts', checked: true }],
          }));
        }
      }
    } catch (e) {
      console.warn('Topic extraction fallback:', e);
    }

    return [
      {
        id: 't_default_1',
        name: 'Core Fundamentals',
        expanded: true,
        subtopics: [
          { id: 's1', name: 'Definitions & Foundations', checked: true },
          { id: 's2', name: 'Key Principles & Rules', checked: true },
        ],
      },
      {
        id: 't_default_2',
        name: 'Applications & Problems',
        expanded: false,
        subtopics: [
          { id: 's3', name: 'Practical Applications', checked: true },
          { id: 's4', name: 'Case Studies', checked: false },
        ],
      },
    ];
  },

  /**
   * Generates test evaluation and diagnostic feedback
   */
  async evaluateTest(params: {
    mode: 'online-mcq' | 'online-written';
    topic?: string;
    questions: MCQQuestion[] | WrittenQuestionItem[];
    answers: Record<string, any>;
  }): Promise<string> {
    const { mode, topic, questions, answers } = params;

    let summaryText = '';
    if (mode === 'online-mcq') {
      const mcqList = questions as MCQQuestion[];
      summaryText = mcqList
        .map((q, idx) => {
          const userIdx = answers[q.id];
          const userAns = userIdx !== undefined ? q.options[userIdx] : '(no answer)';
          const correctAns = q.options[q.correctIndex];
          const isCorrect = userIdx === q.correctIndex;
          return `Q${idx + 1}: ${q.question}\n- Correct Answer: ${correctAns}\n- Student Answer: ${userAns} [${isCorrect ? 'CORRECT' : 'INCORRECT'}]`;
        })
        .join('\n\n');
    } else {
      const writtenList = questions as WrittenQuestionItem[];
      summaryText = writtenList
        .map((q, idx) => {
          const userAns = answers[q.id] || '(no answer)';
          return `Q${idx + 1}: ${q.question}\n- Student Response:\n${userAns}`;
        })
        .join('\n\n');
    }

    const prompt = `Grade and analyze this completed ${mode === 'online-mcq' ? 'MCQ' : 'written'} examination on ${topic || 'the subject'}.

Exam submission details:
${summaryText}

Provide an insightful diagnostic evaluation with:
1. Overall score and performance grade.
2. Strengths and demonstrated knowledge areas.
3. Critical weak spots or misconceptions.
4. Concrete 3-step action plan to master this material.`;

    return await generateContent(prompt);
  },

  /**
   * Generates structured document summary using the AI engine
   * with dynamic prompts altered by format and academic depth selections.
   */
  async generateSummary(params: {
    text?: string;
    fileData?: { data: string; mimeType: string; name: string };
    format?: SummaryFormatType;
    depth?: AcademicDepthType;
    length?: SummaryFormatType;
    extraTask?: string;
  }): Promise<string> {
    const { text, fileData, format, depth, length, extraTask } = params;
    const selectedFormat = format || length || 'detailed_notes';
    const selectedDepth = depth || 'standard';

    const promptText = buildSummarizerPrompt({
      format: selectedFormat,
      depth: selectedDepth,
      extraTask,
      sourceText: text ? text.trim() : undefined,
    });

    if (fileData) {
      return await generateMultimodalContent([
        {
          inlineData: {
            mimeType: fileData.mimeType,
            data: fileData.data,
          },
        },
        {
          text: promptText,
        },
      ]);
    }

    if (!text || !text.trim()) {
      throw new Error('Please provide text or upload a document to summarize.');
    }

    return await generateContent(promptText);
  },

  /**
   * Generates a study planner roadmap and day-by-day timetable
   */
  async generateSchedule(params: {
    goal: string;
    startDate?: string;
    endDate?: string;
    dailyHours: number;
    milestones: { label: string; date?: string }[];
  }): Promise<string> {
    const { goal, startDate, endDate, dailyHours, milestones } = params;
    const milestoneStr = milestones.map((m, i) => `${i + 1}. ${m.label}${m.date ? ` (by ${m.date})` : ''}`).join('\n');

    const prompt = `Construct an intelligent, paced study schedule and revision roadmap.
Goal / Subject: ${goal}
Timeline: ${startDate || 'Today'} through ${endDate || 'Target Exam Date'}
Available Study Time: ${dailyHours} hours per day
Key Milestones:
${milestoneStr || '(Standard progression from fundamentals to mastery)'}

Format the response with:
- Timeline Phase breakdown (Foundation, Core Mastery, Practice & Mock Exams, Final Review)
- Detailed Day-by-Day hourly study blocks with specific actionable tasks
- High-yield spaced repetition revision checkpoints`;

    return await generateContent(prompt);
  },
};
