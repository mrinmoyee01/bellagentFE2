import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

const GlobalProgressBar = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Monitor RTK Query loading states for both API slices
  const apiQueries = useSelector((state: any) => state.api?.queries || {});
  const apiMutations = useSelector((state: any) => state.api?.mutations || {});
  const aiApiQueries = useSelector((state: any) => state.aiApi?.queries || {});
  const aiApiMutations = useSelector((state: any) => state.aiApi?.mutations || {});

  useEffect(() => {
    // Check if any queries or mutations are loading across both slices
    const hasLoadingApiQueries = Object.values(apiQueries).some(
      (query: any) => query?.status === 'pending'
    );
    const hasLoadingApiMutations = Object.values(apiMutations).some(
      (mutation: any) => mutation?.status === 'pending'
    );
    const hasLoadingAiApiQueries = Object.values(aiApiQueries).some(
      (query: any) => query?.status === 'pending'
    );
    const hasLoadingAiApiMutations = Object.values(aiApiMutations).some(
      (mutation: any) => mutation?.status === 'pending'
    );

    const shouldShow = hasLoadingApiQueries || hasLoadingApiMutations || 
                      hasLoadingAiApiQueries || hasLoadingAiApiMutations;

    if (shouldShow && !isLoading) {
      setIsLoading(true);
      setProgress(0);
      
      // Animate progress bar
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 10;
        });
      }, 200);

      return () => clearInterval(interval);
    } else if (!shouldShow && isLoading) {
      // Complete the progress bar
      setProgress(100);
      setTimeout(() => {
        setIsLoading(false);
        setProgress(0);
      }, 200);
    }
  }, [apiQueries, apiMutations, aiApiQueries, aiApiMutations, isLoading]);

  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-transparent">
      <div
        className="h-full bg-blue-500 transition-all duration-200 ease-out"
        style={{ 
          width: `${progress}%`,
          boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)'
        }}
      />
    </div>
  );
};

export default GlobalProgressBar;