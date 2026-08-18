import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { AITool, Favorite } from '../types';
import { useAuth } from '../hooks/useAuth';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { Sparkles, Heart } from 'lucide-react';

export function FavoritesPage() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<AITool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFavorites() {
      if (!user) return;
      try {
        const favQ = query(collection(db, 'favorites'), where('userId', '==', user.uid));
        const favSnap = await getDocs(favQ);
        
        const toolIds = favSnap.docs.map(doc => doc.data().toolId);
        
        if (toolIds.length === 0) {
          setFavorites([]);
          setLoading(false);
          return;
        }

        // Fetch the actual tools (batching or multiple requests)
        // Since 'in' query supports max 10, we could chunk it, but for simplicity we fetch all enabled tools and filter
        const toolsQ = query(collection(db, 'aiTools'), where('enabled', '==', true));
        const toolsSnap = await getDocs(toolsQ);
        
        const favTools = toolsSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as AITool))
          .filter(tool => toolIds.includes(tool.id));
          
        setFavorites(favTools);
      } catch (error) {
        console.error("Error fetching favorites:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchFavorites();
  }, [user]);

  if (!user) {
    return <div className="py-12 text-center text-slate-500">Please log in to view favorites.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Your Favorites</h1>
        <p className="text-slate-500 dark:text-slate-400">Quick access to your most used AI tools.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-32 bg-slate-100 dark:bg-slate-800" />
            </Card>
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {favorites.map((tool, index) => {
            const bgColors = ['bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400', 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400', 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400', 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400'];
            const colorClass = bgColors[index % bgColors.length];

            return (
              <Link key={tool.id} to={`/tool/${tool.slug}`}>
                <Card className="relative group h-full p-0 transition-transform hover:border-blue-500 hover:shadow-md dark:hover:border-blue-500">
                  <Heart className="absolute right-3 top-3 h-4 w-4 text-red-500" fill="currentColor" />
                  <CardHeader className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorClass}`}>
                        <Sparkles className="h-5 w-5" />
                      </div>
                    </div>
                    <CardTitle className="group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {tool.name}
                    </CardTitle>
                    <CardDescription>{tool.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
          <Heart className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">No favorites yet</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Explore the tools and click the heart icon to save them here.
          </p>
          <Link to="/tools" className="mt-4 inline-block text-sm font-bold text-blue-600 hover:text-blue-500">
            Browse Tools &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
