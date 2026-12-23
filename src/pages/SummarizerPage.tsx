import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import {
  FileText,
  Upload,
  Sparkles,
  List,
  FileSpreadsheet,
  BookMarked,
  GraduationCap,
  Gauge,
  Microscope,
  Mail,
  CheckSquare,
  HelpCircle,
  Copy,
  Download,
  AlertCircle,
  Inbox,
  Trash2,
  Check,
  ArrowRight,
  FileCode,
  Layers,
  X,
  RefreshCw,
  Key,
  BookOpen,
} from 'lucide-react';
import {
  aiService,
  parseStructuredSummary,
  type ParsedSummary,
  type SummaryFormatType,
  type AcademicDepthType,
} from '@/services/aiService';
import { isGeminiConfigured, setRuntimeApiKey } from '@/services/gemini';
import { extractPdfText } from '@/lib/pdfExtractor';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { saveActivity } from '@/lib/db';

type OutputViewTab = 'structured' | 'markdown' | 'raw';

interface SavedSummary {
  id: string;
  date: string;
  text: string;
  format: SummaryFormatType;
  depth: AcademicDepthType;
  sourceSnippet: string;
}

interface AttachedFile {
  name: string;
  size: number;
  type: string;
  extractedText?: string;
  dataBase64?: string;
}

const MAX_INPUT_CHARS = 100000;
const TIMEOUT_SECONDS = 60; // 60-second timeout for large document support

type ProgressStage = 'idle' | 'parsing' | 'sending' | 'formatting';

const formatOptions: { id: SummaryFormatType; label: string; icon: typeof List; desc: string }[] = [
  {
    id: 'bullet_points',
    label: 'Bullet Points',
    icon: List,
    desc: 'Clean, punchy bullet points without lengthy paragraphs.',
  },
  {
    id: 'one_page',
    label: '1-Page Summary',
    icon: FileSpreadsheet,
    desc: 'Concise 1-page executive summary with key highlighted terms.',
  },
  {
    id: 'detailed_notes',
    label: 'Detailed Notes',
    icon: BookMarked,
    desc: 'Structured in-depth notes with headers, vocabulary, and action items.',
  },
];

const depthOptions: { id: AcademicDepthType; label: string; icon: typeof Gauge; desc: string }[] = [
  {
    id: 'beginner',
    label: 'Beginner',
    icon: GraduationCap,
    desc: 'Simple everyday language, clear analogies, and basic concepts.',
  },
  {
    id: 'standard',
    label: 'Standard',
    icon: Gauge,
    desc: 'Balanced high school and undergraduate academic vocabulary.',
  },
  {
    id: 'deep_technical',
    label: 'Deep Technical',
    icon: Microscope,
    desc: 'Advanced analytical terminology, deep academic theory, and critical evaluations.',
  },
];

const suggestions = [
  { icon: Mail, label: 'Draft Email Reply', prompt: 'Draft a professional email summary reply based on the key takeaways above.' },
  { icon: CheckSquare, label: 'Expand Action Checklist', prompt: 'Extract a concrete 7-step action checklist with milestones from the summary above.' },
  { icon: HelpCircle, label: '5 Study & Exam Questions', prompt: 'Generate 5 high-yield study questions and answer keys based on this summary.' },
];

const SAMPLE_TEXT = `Photosynthesis is a biological process utilized by green plants, algae, and certain bacteria to convert light energy, usually from the sun, into chemical energy in the form of glucose. The overall chemical equation is: 6CO2 + 6H2O + photons -> C6H12O6 + 6O2.

The process occurs in two primary stages:
1. Light-Dependent Reactions: Occurring in the thylakoid membranes of chloroplasts, chlorophyll pigments absorb photons, exciting electrons. Water molecules are photolyzed into protons, electrons, and oxygen gas (which is released). ATP synthase and NADP+ reductase generate ATP and NADPH to power the next phase.
2. Light-Independent Reactions (The Calvin Cycle): Occurring in the chloroplast stroma, the enzyme RuBisCO facilitates carbon fixation, incorporating atmospheric CO2 into 3-PGA, which is then reduced using ATP and NADPH into G3P (glyceraldehyde-3-phosphate), ultimately forming glucose.

Key regulatory factors include light intensity, carbon dioxide concentration, ambient temperature, and water availability. Understanding photosynthesis is foundational to plant physiology, agricultural optimization, and global carbon cycle dynamics.`;

export function SummarizerPage() {
  const { consumeTrial, addHistory } = useApp();
  const { user, consumeTrialAction } = useAuth();

  // Dynamic user selections for prompt construction
  const [summaryFormat, setSummaryFormat] = useState<SummaryFormatType>('detailed_notes');
  const [academicDepth, setAcademicDepth] = useState<AcademicDepthType>('standard');

  const [rawText, setRawText] = useState('');
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedSummary | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<OutputViewTab>('structured');

  const [loading, setLoading] = useState(false);
  const [progressStage, setProgressStage] = useState<ProgressStage>('idle');
  const [loadingStage, setLoadingStage] = useState('Parsing PDF text...');
  const [truncationWarning, setTruncationWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [savedSummaries, setSavedSummaries] = useLocalStorage<SavedSummary[]>('clarifyx.summaries', []);

  useEffect(() => {
    setApiKeyMissing(!isGeminiConfigured());
  }, []);

  const handleFileUpload = async (file: File) => {
    setError(null);
    setTruncationWarning(null);
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isText =
      file.type.startsWith('text/') ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.json') ||
      file.name.endsWith('.csv');

    if (isPdf) {
      setIsExtractingPdf(true);
      setProgressStage('parsing');
      setLoadingStage('Parsing PDF text...');

      try {
        // Extract plain text directly in the browser while stripping image binary streams and font metadata
        const extractedText = await extractPdfText(file);

        if (extractedText && extractedText.trim().length > 20) {
          const rawExtracted = extractedText.trim();
          let finalText = rawExtracted;

          // Truncation and token guardrails: 100,000 characters
          if (rawExtracted.length > MAX_INPUT_CHARS) {
            finalText = rawExtracted.slice(0, MAX_INPUT_CHARS);
            setTruncationWarning('Large document detected: Summarizing the first 100,000 characters.');
          } else {
            setTruncationWarning(null);
          }

          setRawText(finalText);
          setAttachedFile({
            name: file.name,
            size: file.size,
            type: 'application/pdf',
            extractedText: finalText,
          });
          setIsExtractingPdf(false);
          setProgressStage('idle');
          return;
        }

        // Fallback for image-only/scanned PDFs
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          const base64Data = result.split(',')[1];
          if (base64Data) {
            setAttachedFile({
              name: file.name,
              size: file.size,
              type: 'application/pdf',
              dataBase64: base64Data,
            });
          } else {
            setError('Could not read PDF content.');
          }
          setIsExtractingPdf(false);
          setProgressStage('idle');
        };
        reader.onerror = () => {
          setError('Failed to read PDF file. Please try again.');
          setIsExtractingPdf(false);
          setProgressStage('idle');
        };
        reader.readAsDataURL(file);
      } catch (err: any) {
        console.warn('PDF extraction error:', err);
        setError('Failed to extract text from PDF. You can paste notes directly.');
        setIsExtractingPdf(false);
        setProgressStage('idle');
      }
    } else if (isText) {
      // For plain text files, read as human-readable text
      const reader = new FileReader();
      reader.onload = () => {
        const text = (reader.result as string) || '';
        let finalText = text;
        if (text.length > MAX_INPUT_CHARS) {
          finalText = text.slice(0, MAX_INPUT_CHARS);
          setTruncationWarning('Large document detected: Summarizing the first 100,000 characters.');
        } else {
          setTruncationWarning(null);
        }
        setRawText(finalText);
        setAttachedFile({
          name: file.name,
          size: file.size,
          type: 'text/plain',
        });
      };
      reader.onerror = () => {
        setError('Failed to read text file.');
      };
      reader.readAsText(file);
    } else {
      // Fallback for other documents: try reading as text
      const reader = new FileReader();
      reader.onload = () => {
        const text = (reader.result as string) || '';
        if (text && text.trim()) {
          let finalText = text;
          if (text.length > MAX_INPUT_CHARS) {
            finalText = text.slice(0, MAX_INPUT_CHARS);
            setTruncationWarning('Large document detected: Summarizing the first 100,000 characters.');
          } else {
            setTruncationWarning(null);
          }
          setRawText(finalText);
          setAttachedFile({
            name: file.name,
            size: file.size,
            type: file.type || 'document',
          });
        }
      };
      reader.readAsText(file);
    }
  };

  const removeAttachedFile = () => {
    setAttachedFile(null);
    setTruncationWarning(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveCustomKey = () => {
    if (customKeyInput.trim()) {
      setRuntimeApiKey(customKeyInput.trim());
      setApiKeyMissing(false);
      setShowKeyModal(false);
      setError(null);
    }
  };

  const generate = async (extraTask?: string) => {
    if (!attachedFile && !rawText.trim()) {
      setError('Please upload a document or paste text to summarize.');
      return;
    }

    if (!isGeminiConfigured()) {
      setApiKeyMissing(true);
      setError('API key is not configured. Please set VITE_GEMINI_API_KEY or configure a key.');
      return;
    }

    // Cancel any previous in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLoading(true);
    setProgressStage('sending');
    setLoadingStage('Sending to AI...');
    setError(null);
    if (!extraTask) {
      setSummary(null);
      setParsed(null);
      setCompletedTasks({});
    }

    // Stage progression: "Sending to AI..." -> "Formatting summary..."
    const stageTimer1 = setTimeout(() => {
      setProgressStage('formatting');
      setLoadingStage('Formatting summary...');
    }, 2800);

    // 60-second client-side timeout fallback
    const timeoutTimer = setTimeout(() => {
      abortController.abort();
    }, TIMEOUT_SECONDS * 1000);

    try {
      let result = '';
      let textToSend = rawText.trim();
      if (textToSend.length > MAX_INPUT_CHARS) {
        textToSend = textToSend.slice(0, MAX_INPUT_CHARS);
        setTruncationWarning('Large document detected: Summarizing the first 100,000 characters.');
      }

      // If text was extracted from PDF (or raw text present), send clean plain text payload
      if (textToSend) {
        result = await aiService.generateSummary({
          text: textToSend,
          format: summaryFormat,
          depth: academicDepth,
          extraTask,
        });
      } else if (attachedFile?.dataBase64) {
        // Scanned image PDF fallback
        result = await aiService.generateSummary({
          fileData: {
            data: attachedFile.dataBase64,
            mimeType: 'application/pdf',
            name: attachedFile.name,
          },
          format: summaryFormat,
          depth: academicDepth,
          extraTask,
        });
      }

      clearTimeout(timeoutTimer);
      clearTimeout(stageTimer1);

      if (abortController.signal.aborted) {
        throw new Error(`Request timed out after ${TIMEOUT_SECONDS} seconds. Please try again.`);
      }

      setSummary(result);
      const parsedStructure = parseStructuredSummary(result);
      setParsed(parsedStructure);

      consumeTrial();
      consumeTrialAction();

      const formatLabel = formatOptions.find((l) => l.id === summaryFormat)?.label || summaryFormat;
      const depthLabel = depthOptions.find((d) => d.id === academicDepth)?.label || academicDepth;
      const sourceLabel = attachedFile ? attachedFile.name : `${textToSend.slice(0, 35)}...`;
      const itemTitle = `Summary: ${sourceLabel}`;
      const itemSubtitle = `${formatLabel} · ${depthLabel}`;
      const itemMeta = attachedFile
        ? `Document (${(attachedFile.size / 1024).toFixed(1)} KB)`
        : `${textToSend.length.toLocaleString()} chars`;

      addHistory({
        module: 'summarizer',
        title: itemTitle,
        subtitle: itemSubtitle,
        meta: itemMeta,
      });

      if (user?.id) {
        saveActivity({
          user_id: user.id,
          module_type: 'summarizer',
          title: itemTitle,
          subtitle: itemSubtitle,
          content_json: {
            text: result,
            format: summaryFormat,
            depth: academicDepth,
            sourceSnippet: sourceLabel,
          },
          meta: itemMeta,
        }).catch((err) => console.warn('Activity save notice:', err));
      }

      setSavedSummaries((prev) => [
        {
          id: `s${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          text: result,
          format: summaryFormat,
          depth: academicDepth,
          sourceSnippet: sourceLabel,
        },
        ...prev.slice(0, 19),
      ]);
    } catch (e: any) {
      clearTimeout(timeoutTimer);
      clearTimeout(stageTimer1);

      if (abortController.signal.aborted || e?.name === 'AbortError' || e?.message?.includes('timed out')) {
        setError(`Request timed out after ${TIMEOUT_SECONDS} seconds. Long document processing took too long.`);
      } else {
        setError(e?.message || 'Failed to generate summary. Please try again.');
      }
    } finally {
      setLoading(false);
      setProgressStage('idle');
    }
  };

  const copyToClipboard = (contentToCopy?: string) => {
    const text = contentToCopy || summary;
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportSummary = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Clarifyx-Summary-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteSummary = (id: string) => {
    setSavedSummaries((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleTask = (idx: number) => {
    setCompletedTasks((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const currentFormatLabel = formatOptions.find((l) => l.id === summaryFormat)?.label || summaryFormat;
  const currentDepthLabel = depthOptions.find((d) => d.id === academicDepth)?.label || academicDepth;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8 max-w-6xl mx-auto pb-16"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.03] text-purple-300 border border-white/10 backdrop-blur-md">
            <FileText size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-white">AI Summarizer & Notes</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[10px] font-medium text-purple-300">
                <Sparkles size={11} /> AI Fast Engine
              </span>
            </div>
            <p className="text-sm text-white/50">
              Transform lectures, documents, research papers, and notes into structured academic briefings.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setRawText(SAMPLE_TEXT);
            setAttachedFile(null);
            setError(null);
          }}
          className="self-start sm:self-auto text-xs font-medium text-white/60 hover:text-white bg-white/[0.02] hover:bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl transition-all"
        >
          Load Academic Sample
        </button>
      </div>

      {/* Large Document Truncation Warning Banner */}
      <AnimatePresence>
        {truncationWarning && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 backdrop-blur-xl flex items-center justify-between gap-3 text-amber-200 shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <AlertCircle size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-100">Document Size Limit Guardrail</p>
                <p className="text-xs text-amber-200/90 mt-0.5">{truncationWarning}</p>
              </div>
            </div>
            <button
              onClick={() => setTruncationWarning(null)}
              className="p-1.5 rounded-lg text-amber-400 hover:text-amber-100 hover:bg-amber-500/20 transition-colors"
              title="Dismiss warning"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Dark-Mode Error Toast Notification */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="rounded-2xl border border-rose-500/30 bg-[#140b0b] p-4 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 text-rose-200"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
                <AlertCircle size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-rose-100">Generation Error</p>
                <p className="text-xs text-rose-200/80 mt-0.5">{error}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => generate()}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <RefreshCw size={12} /> Retry
              </button>
              <button
                onClick={() => setError(null)}
                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-200 hover:bg-rose-500/10 transition-colors"
                title="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Missing API Key Banner */}
      <AnimatePresence>
        {apiKeyMissing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-2xl border border-white/10 bg-[#121212] p-4 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-white/80"
          >
            <div className="flex items-center gap-3">
              <Key className="shrink-0 text-purple-300" size={18} />
              <div>
                <p className="text-sm font-semibold text-white">API Key Required</p>
                <p className="text-xs text-white/50">
                  Set <code className="bg-white/5 px-1.5 py-0.5 rounded text-purple-300 font-mono">VITE_GEMINI_API_KEY</code> in your .env or enter your key to start.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowKeyModal(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white/10 text-white hover:bg-white/15 border border-white/10 transition-colors shrink-0"
            >
              Enter API Key
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* API Key Modal */}
      <AnimatePresence>
        {showKeyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121212] p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Key size={18} className="text-purple-400" /> Configure API Key
                </h3>
                <button
                  onClick={() => setShowKeyModal(false)}
                  className="rounded-lg p-1 text-white/40 hover:text-white hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">
                Enter your API key to enable live summaries. The key is securely preserved for this session.
              </p>
              <input
                type="password"
                placeholder="Paste API key here..."
                value={customKeyInput}
                onChange={(e) => setCustomKeyInput(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-purple-500/50 focus:outline-none"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowKeyModal(false)}
                  className="px-4 py-2 text-xs font-medium text-white/50 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCustomKey}
                  disabled={!customKeyInput.trim()}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-40 transition-colors"
                >
                  Save & Connect
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dual-Pane Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Pane — Input Handling & Dynamic Controls */}
        <div className="space-y-6">
          {/* Input Box Card */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-4 flex items-center justify-between">
              <span>Source Material</span>
              {(rawText || attachedFile) && (
                <button
                  onClick={() => {
                    setRawText('');
                    removeAttachedFile();
                  }}
                  className="text-[11px] normal-case text-white/40 hover:text-rose-400 transition-colors"
                >
                  Clear all
                </button>
              )}
            </h2>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,.txt,.md,.docx,.doc,.csv,.json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileUpload(e.target.files[0]);
                }
              }}
            />

            {/* Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileUpload(e.dataTransfer.files[0]);
                }
              }}
              className={`group flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition-all cursor-pointer ${
                isDragOver
                  ? 'border-purple-400 bg-purple-500/10'
                  : 'border-white/10 bg-white/[0.01] hover:border-purple-500/30 hover:bg-white/[0.03]'
              }`}
            >
              <Upload size={26} className="mb-2.5 text-white/40 group-hover:text-purple-300 transition-colors" />
              <p className="text-sm font-medium text-white/90">Drop Document or PDF here</p>
              <p className="text-xs text-white/40 mt-1">
                {isExtractingPdf
                  ? 'Extracting plain text from PDF in browser...'
                  : 'Fast client-side PDF text extraction, TXT, Markdown, DOCX'}
              </p>
            </div>

            {/* Attached File Preview Badge */}
            {attachedFile && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-purple-300">
                    <FileText size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{attachedFile.name}</p>
                    <p className="text-[10px] text-white/40">
                      {formatFileSize(attachedFile.size)} · {rawText ? `${rawText.length.toLocaleString()} chars extracted` : 'Ready for analysis'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAttachedFile();
                  }}
                  className="rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-rose-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}

            {/* Text Input Area */}
            <div className="mt-5">
              <label htmlFor="raw-text-area" className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                {attachedFile ? 'Extracted text & notes' : 'Or paste text directly'}
              </label>
              <textarea
                id="raw-text-area"
                className="mt-2 min-h-[160px] resize-y w-full rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm text-white placeholder-white/25 focus:border-purple-500/40 focus:outline-none transition-all font-sans leading-relaxed"
                placeholder="Paste lecture notes, study guide, research article, or syllabus content here…"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-white/40">
                <span>{rawText ? `${rawText.length.toLocaleString()} / ${MAX_INPUT_CHARS.toLocaleString()} characters` : 'No text entered'}</span>
                <span>{rawText ? `${rawText.trim().split(/\s+/).filter(Boolean).length} words` : ''}</span>
              </div>
            </div>
          </div>

          {/* Dynamic Selection Presets */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl">
            <h3 className="mb-4 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-white/70">
              <Sparkles size={14} className="text-purple-300" /> Dynamic Prompt Customization
            </h3>

            <div className="space-y-5">
              {/* Summary Format Presets */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-white/50">Summary Format</p>
                  <span className="text-[10px] text-purple-300/80 font-mono">{currentFormatLabel}</span>
                </div>
                <div className="grid gap-2 grid-cols-3">
                  {formatOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = summaryFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSummaryFormat(opt.id)}
                        className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-center text-xs font-medium transition-all ${
                          active
                            ? 'border-purple-500/50 bg-purple-500/15 text-white shadow-sm'
                            : 'border-white/10 bg-white/[0.02] text-white/50 hover:border-white/20 hover:bg-white/[0.04]'
                        }`}
                        title={opt.desc}
                      >
                        <Icon size={16} className={active ? 'text-purple-300' : 'text-white/40'} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Academic Depth Presets */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-white/50">Academic Depth</p>
                  <span className="text-[10px] text-indigo-300/80 font-mono">{currentDepthLabel}</span>
                </div>
                <div className="grid gap-2 grid-cols-3">
                  {depthOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = academicDepth === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAcademicDepth(opt.id)}
                        className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-center text-xs font-medium transition-all ${
                          active
                            ? 'border-indigo-500/50 bg-indigo-500/15 text-white shadow-sm'
                            : 'border-white/10 bg-white/[0.02] text-white/50 hover:border-white/20 hover:bg-white/[0.04]'
                        }`}
                        title={opt.desc}
                      >
                        <Icon size={16} className={active ? 'text-indigo-300' : 'text-white/40'} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Generate Action Button */}
            <button
              onClick={() => generate()}
              disabled={loading || (!rawText.trim() && !attachedFile)}
              className={`mt-6 w-full rounded-2xl py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                loading || (!rawText.trim() && !attachedFile)
                  ? 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
                  : 'bg-white text-black hover:bg-gray-200 active:scale-[0.99]'
              }`}
            >
              {loading ? (
                <>
                  <RefreshCw size={15} className="animate-spin text-black" />
                  Processing summary...
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  Generate Structured Summary
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Pane — Output State */}
        <div className="space-y-6">
          {/* Output Styled Dark Glassmorphic Card */}
          <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl overflow-hidden min-h-[520px] flex flex-col">
            {/* Output Header */}
            <div className="p-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.01]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-purple-300 border border-white/10">
                  <FileText size={16} />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-white">Summary Output</h3>
                  {summary && (
                    <p className="text-[10px] text-white/40">
                      Generated with Clarifyx Academic AI Engine ({currentFormatLabel} · {currentDepthLabel})
                    </p>
                  )}
                </div>
              </div>

              {summary && !loading && (
                <div className="flex items-center gap-2">
                  {/* View Tabs */}
                  <div className="flex rounded-xl bg-white/5 p-1 border border-white/5">
                    <button
                      onClick={() => setActiveTab('structured')}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        activeTab === 'structured'
                          ? 'bg-white/10 text-white'
                          : 'text-white/50 hover:text-white'
                      }`}
                    >
                      <Layers size={12} /> Structured
                    </button>
                    <button
                      onClick={() => setActiveTab('markdown')}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        activeTab === 'markdown'
                          ? 'bg-white/10 text-white'
                          : 'text-white/50 hover:text-white'
                      }`}
                    >
                      <BookOpen size={12} /> Markdown
                    </button>
                    <button
                      onClick={() => setActiveTab('raw')}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        activeTab === 'raw'
                          ? 'bg-white/10 text-white'
                          : 'text-white/50 hover:text-white'
                      }`}
                    >
                      <FileCode size={12} /> Raw
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Card Content Area with subtle dark Obsidian styling */}
            <div className="p-6 flex-1 flex flex-col">
              {loading || isExtractingPdf ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
                    {/* Pulsing Core Icon */}
                    <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
                      <div className="absolute inset-0 rounded-2xl bg-purple-500/20 blur-xl animate-pulse" />
                      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-purple-300">
                        <Sparkles size={24} className="animate-spin text-purple-300" style={{ animationDuration: '3s' }} />
                      </div>
                    </div>

                    {/* Stage Label */}
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-white tracking-wide">
                        {loadingStage}
                      </h4>
                      <p className="text-xs text-white/40">
                        AI Fast Engine is processing your academic document
                      </p>
                    </div>

                    {/* Multi-Stage Visual Progress Bar */}
                    <div className="space-y-3 pt-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5 border border-white/5">
                        <motion.div
                          className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-400 rounded-full"
                          initial={{ width: '15%' }}
                          animate={{
                            width:
                              progressStage === 'parsing'
                                ? '33%'
                                : progressStage === 'sending'
                                ? '66%'
                                : progressStage === 'formatting'
                                ? '95%'
                                : '50%',
                          }}
                          transition={{ duration: 0.6, ease: 'easeInOut' }}
                        />
                      </div>

                      {/* 3 Step Stages */}
                      <div className="grid grid-cols-3 gap-2 text-left pt-1">
                        {/* Step 1 */}
                        <div
                          className={`rounded-xl p-2 border transition-all ${
                            progressStage === 'parsing'
                              ? 'border-purple-500/40 bg-purple-500/10 text-purple-200'
                              : progressStage === 'sending' || progressStage === 'formatting'
                              ? 'border-white/10 bg-white/[0.03] text-white/70'
                              : 'border-white/5 bg-white/[0.01] text-white/30'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/10 text-[9px] font-bold">
                              1
                            </span>
                            <span className="text-[10px] font-medium truncate">Parsing PDF</span>
                          </div>
                          <p className="text-[9px] text-white/40 mt-0.5 truncate">Client extract</p>
                        </div>

                        {/* Step 2 */}
                        <div
                          className={`rounded-xl p-2 border transition-all ${
                            progressStage === 'sending'
                              ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-200'
                              : progressStage === 'formatting'
                              ? 'border-white/10 bg-white/[0.03] text-white/70'
                              : 'border-white/5 bg-white/[0.01] text-white/30'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/10 text-[9px] font-bold">
                              2
                            </span>
                            <span className="text-[10px] font-medium truncate">Sending to AI</span>
                          </div>
                          <p className="text-[9px] text-white/40 mt-0.5 truncate">60s timeout</p>
                        </div>

                        {/* Step 3 */}
                        <div
                          className={`rounded-xl p-2 border transition-all ${
                            progressStage === 'formatting'
                              ? 'border-purple-500/40 bg-purple-500/10 text-purple-200'
                              : 'border-white/5 bg-white/[0.01] text-white/30'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/10 text-[9px] font-bold">
                              3
                            </span>
                            <span className="text-[10px] font-medium truncate">Formatting</span>
                          </div>
                          <p className="text-[9px] text-white/40 mt-0.5 truncate">Structured</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : summary ? (
                <div className="space-y-6 flex-1 flex flex-col">
                  {/* Badges Bar */}
                  <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Badge variant="accent" className="bg-purple-500/10 text-purple-300 border-purple-500/20 text-[11px]">
                        {currentFormatLabel}
                      </Badge>
                      <Badge variant="violet" className="bg-indigo-500/10 text-indigo-300 border-indigo-500/20 text-[11px]">
                        {currentDepthLabel}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => copyToClipboard()}
                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-white/10"
                      >
                        {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={exportSummary}
                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-white/10"
                      >
                        <Download size={13} /> Export .md
                      </button>
                    </div>
                  </div>

                  {/* Main Structured View */}
                  {activeTab === 'structured' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-5 flex-1 overflow-y-auto max-h-[520px] pr-2 no-scrollbar"
                    >
                      {/* 1. Main Concept Summary */}
                      {parsed?.mainConcept && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
                          <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
                            <Sparkles size={14} className="text-purple-300" /> 1. Main Concept Summary
                          </div>
                          <p className="text-sm leading-relaxed text-white/90 whitespace-pre-wrap">
                            {parsed.mainConcept}
                          </p>
                        </div>
                      )}

                      {/* 2. Key Takeaways */}
                      {parsed?.keyTakeaways && parsed.keyTakeaways.length > 0 && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                          <div className="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-wider">
                            <List size={14} className="text-purple-300" /> 2. Key Takeaways
                          </div>
                          <ul className="space-y-2">
                            {parsed.keyTakeaways.map((takeaway, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-sm text-white/85 leading-relaxed">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 text-[10px] font-bold mt-0.5">
                                  {idx + 1}
                                </span>
                                <span>{takeaway}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* 3. Important Vocabulary / Terms */}
                      {parsed?.vocabulary && parsed.vocabulary.length > 0 && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                          <div className="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-wider">
                            <BookMarked size={14} className="text-purple-300" /> 3. Important Vocabulary & Terms
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {parsed.vocabulary.map((v, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl border border-white/5 bg-white/[0.02] p-3 space-y-1 transition-colors hover:border-white/15"
                              >
                                <p className="text-xs font-bold text-purple-200">{v.term}</p>
                                {v.definition && (
                                  <p className="text-xs text-white/70 leading-relaxed">{v.definition}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 4. Action Items Checklist */}
                      {parsed?.actionItems && parsed.actionItems.length > 0 && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-wider">
                              <CheckSquare size={14} className="text-purple-300" /> 4. Action Items & Next Steps
                            </div>
                            <span className="text-[11px] text-white/40">
                              {Object.values(completedTasks).filter(Boolean).length}/{parsed.actionItems.length} completed
                            </span>
                          </div>
                          <div className="space-y-2">
                            {parsed.actionItems.map((task, idx) => {
                              const done = !!completedTasks[idx];
                              return (
                                <div
                                  key={idx}
                                  onClick={() => toggleTask(idx)}
                                  className={`flex items-start gap-3 rounded-xl border p-3 text-xs font-medium cursor-pointer transition-all ${
                                    done
                                      ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-200 line-through opacity-70'
                                      : 'border-white/5 bg-white/[0.02] text-white/80 hover:bg-white/[0.04]'
                                  }`}
                                >
                                  <div
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border mt-0.5 ${
                                      done ? 'border-emerald-400 bg-emerald-400 text-black' : 'border-white/20'
                                    }`}
                                  >
                                    {done && <Check size={12} />}
                                  </div>
                                  <span className="leading-relaxed">{task}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Formatted Markdown View */}
                  {activeTab === 'markdown' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-2xl border border-white/5 bg-[#0a0a0a] p-5 text-sm leading-relaxed text-white/85 flex-1 overflow-y-auto max-h-[520px] whitespace-pre-wrap font-sans"
                    >
                      {summary}
                    </motion.div>
                  )}

                  {/* Raw Text Code View */}
                  {activeTab === 'raw' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-2xl border border-white/5 bg-[#050505] p-4 text-xs leading-relaxed text-white/70 font-mono flex-1 overflow-y-auto max-h-[520px] whitespace-pre"
                    >
                      {summary}
                    </motion.div>
                  )}
                </div>
              ) : (
                /* Empty Placeholder State */
                <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
                  <div className="h-14 w-14 rounded-2xl bg-white/[0.02] border border-white/10 flex items-center justify-center mb-4 text-white/30">
                    <FileText size={24} />
                  </div>
                  <p className="text-sm font-semibold text-white">Ready to Summarize</p>
                  <p className="text-xs text-white/40 mt-1 max-w-sm">
                    Upload a document or paste lecture notes on the left, then click &quot;Generate Structured Summary&quot;.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Smart AI Suggestions */}
          <AnimatePresence>
            {summary && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6"
              >
                <h3 className="mb-1 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-white/70">
                  <Sparkles size={14} className="text-purple-300" /> Smart Follow-up Actions
                </h3>
                <p className="mb-4 text-xs text-white/40">
                  Refine or transform this summary with one-click AI actions.
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {suggestions.map((s) => {
                    const Icon = s.icon;
                    return (
                      <button
                        key={s.label}
                        onClick={() => generate(s.prompt)}
                        className="group flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-center transition-all hover:border-white/20 hover:bg-white/[0.04]"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-purple-300 transition group-hover:bg-white/10">
                          <Icon size={15} />
                        </div>
                        <span className="text-xs font-medium text-white/80 group-hover:text-white">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Saved Summaries Section */}
      <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
            <BookMarked size={16} className="text-purple-300" /> Saved Summaries History
          </h3>
          {savedSummaries.length > 0 && (
            <span className="text-xs text-white/40">{savedSummaries.length} saved</span>
          )}
        </div>

        {savedSummaries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="h-12 w-12 rounded-2xl bg-white/[0.02] flex items-center justify-center mb-2.5 text-white/30 border border-white/5">
              <Inbox size={20} />
            </div>
            <p className="text-xs font-medium text-white/70">No saved summaries yet</p>
            <p className="text-[11px] text-white/40 mt-0.5">
              Generated summaries will appear here for quick revision.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {savedSummaries.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04] hover:border-white/20 flex flex-col justify-between"
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <Badge variant="accent" className="bg-white/5 text-purple-300 border-white/10 text-[10px]">
                        {formatOptions.find((l) => l.id === s.format)?.label || s.format}
                      </Badge>
                      <Badge variant="violet" className="bg-white/5 text-indigo-300 border-white/10 text-[10px]">
                        {depthOptions.find((d) => d.id === s.depth)?.label || s.depth}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-white/40">{s.date}</span>
                      <button
                        onClick={() => deleteSummary(s.id)}
                        className="rounded-lg p-1.5 text-white/40 transition hover:bg-rose-500/10 hover:text-rose-400"
                        title="Delete summary"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-purple-300/80 font-medium truncate mb-1">
                    Source: {s.sourceSnippet}
                  </p>
                  <p className="line-clamp-3 whitespace-pre-wrap text-xs text-white/60 leading-relaxed">
                    {s.text}
                  </p>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-white/5 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSummary(s.text);
                      setParsed(parseStructuredSummary(s.text));
                      setSummaryFormat(s.format || 'detailed_notes');
                      setAcademicDepth(s.depth || 'standard');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex items-center gap-1.5 text-xs font-medium text-purple-300 hover:text-purple-200 transition-colors"
                  >
                    Load into viewer <ArrowRight size={12} />
                  </button>
                  <button
                    onClick={() => copyToClipboard(s.text)}
                    className="text-xs text-white/40 hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
