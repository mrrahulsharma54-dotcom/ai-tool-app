import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, limit, deleteDoc, doc } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';
import { db } from '../lib/firebase';
import { History } from '../types';
import { useAuth } from '../hooks/useAuth';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Trash2 } from 'lucide-react';

export function HistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<History[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [user]);

  async function fetchHistory() {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'history'),
        where('userId', '==', user.uid)
        // Note: ordering by createdAt requires a composite index in Firestore if queried with where().
        // For simplicity, we fetch all and sort client-side to avoid index requirement for now.
      );
      const snapshot = await getDocs(q);
      const historyData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as History));
      historyData.sort((a, b) => b.createdAt - a.createdAt);
      setHistory(historyData);
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'history', id));
      setHistory(prev => prev.filter(h => h.id !== id));
    } catch (error) {
      console.error("Error deleting history:", error);
    }
  };

  if (!user) {
    return <div className="py-12 text-center text-slate-500">Please log in to view history.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Generation History</h1>
        <p className="text-slate-500 dark:text-slate-400">Review your past AI generations.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse h-32 bg-slate-50 dark:bg-slate-900" />
          ))}
        </div>
      ) : history.length > 0 ? (
        <div className="space-y-6">
          {history.map(item => (
            <Card key={item.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-slate-50/50 py-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div>
                  <CardTitle className="text-base">{item.toolName}</CardTitle>
                  <p className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id!)} className="h-8 w-8 p-0 text-red-500 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">Prompt</h4>
                  <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {item.input}
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">Result</h4>
                  <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <div className="markdown-body prose prose-sm dark:prose-invert max-h-60 overflow-y-auto">
                      <ReactMarkdown>{item.output}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No history yet</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Generate some content using the AI tools to see it here.
          </p>
        </div>
      )}
    </div>
  );
}
