import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';
import { db } from '../lib/firebase';
import { AITool, History, Favorite } from '../types';
import { useAuth } from '../hooks/useAuth';
import { generateAIResponse } from '../lib/api';
import { Button } from '../components/Button';
import { Textarea } from '../components/Input';
import { Card } from '../components/Card';
import { ArrowLeft, Heart, Copy, RotateCcw, Share2, Sparkles, Loader2, Check } from 'lucide-react';

export function ToolViewPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  
  const [tool, setTool] = useState<AITool | null>(null);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchTool() {
      if (!slug) return;
      try {
        const q = query(collection(db, 'aiTools'), where('slug', '==', slug), where('enabled', '==', true));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const toolData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as AITool;
          setTool(toolData);
          
          // Check favorite
          if (user) {
            const favQ = query(collection(db, 'favorites'), where('userId', '==', user.uid), where('toolId', '==', toolData.id));
            const favSnap = await getDocs(favQ);
            if (!favSnap.empty) {
              setIsFavorite(true);
              setFavoriteId(favSnap.docs[0].id);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching tool:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTool();
  }, [slug, user]);

  const handleGenerate = async () => {
    if (!input.trim() || !tool || !user) return;
    
    setIsGenerating(true);
    setError('');
    setOutput('');

    try {
      const result = await generateAIResponse(tool.systemPrompt, input, tool.outputType);
      setOutput(result);
      
      // Save history
      await addDoc(collection(db, 'history'), {
        userId: user.uid,
        toolId: tool.id,
        toolName: tool.name,
        input,
        output: result,
        createdAt: Date.now()
      });
      
    } catch (err: any) {
      setError(err.message || 'An error occurred during generation');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user || !tool) return;
    try {
      if (isFavorite && favoriteId) {
        await deleteDoc(doc(db, 'favorites', favoriteId));
        setIsFavorite(false);
        setFavoriteId(null);
      } else {
        const docRef = await addDoc(collection(db, 'favorites'), {
          userId: user.uid,
          toolId: tool.id,
          createdAt: Date.now()
        });
        setIsFavorite(true);
        setFavoriteId(docRef.id);
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${tool?.name} Output`,
        text: output,
      }).catch(console.error);
    } else {
      handleCopy();
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  }

  if (!tool) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Tool not found</h2>
        <Link to="/tools" className="mt-4 text-blue-600 hover:underline">Back to Explore</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/tools" className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{tool.name}</h1>
        </div>
        <button 
          onClick={toggleFavorite}
          className={`rounded-full p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 ${isFavorite ? 'text-red-500' : 'text-slate-500'}`}
        >
          <Heart className="h-6 w-6" fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>

      <p className="text-slate-500 dark:text-slate-400">{tool.description}</p>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Input Section */}
        <div className="space-y-4">
          <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Your Input</label>
          <Textarea 
            placeholder={tool.placeholder} 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[250px] resize-y"
          />
          <div className="flex gap-2">
            {!user ? (
              <Link to="/login" className="flex-1">
                <Button className="w-full">Sign in to Generate</Button>
              </Link>
            ) : (
              <Button 
                className="flex-1" 
                onClick={handleGenerate}
                disabled={!input.trim() || isGenerating}
              >
                {isGenerating ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles className="mr-2 h-4 w-4" /> Generate</>
                )}
              </Button>
            )}
            <Button variant="outline" onClick={() => setInput('')} disabled={isGenerating || !input}>
              Clear
            </Button>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        {/* Output Section */}
        <div className="space-y-4">
          <label className="text-sm font-medium text-slate-900 dark:text-slate-200">AI Output</label>
          <Card className="flex min-h-[250px] flex-col overflow-hidden p-0">
            <div className="flex-1 overflow-auto p-4 text-sm text-slate-800 dark:text-slate-200">
              {output ? (
                <div className="markdown-body prose dark:prose-invert">
                  <ReactMarkdown>{output}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">
                  Results will appear here
                </div>
              )}
            </div>
            {output && (
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900/50">
                <button onClick={handleCopy} className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white" title="Copy">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
                <button onClick={() => handleGenerate()} className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white" title="Regenerate">
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button onClick={handleShare} className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white" title="Share">
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
