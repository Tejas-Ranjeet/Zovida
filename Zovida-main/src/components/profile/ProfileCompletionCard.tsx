import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { UserCheck, AlertCircle, ChevronRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface ProfileCompletionCardProps {
  percentage: number;
  missingFields: string[];
}

const ProfileCompletionCard = ({ percentage, missingFields }: ProfileCompletionCardProps) => {
  const navigate = useNavigate();

  if (percentage === 100) return null; // Don't show if complete

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <Card className="border-none shadow-xl bg-gradient-to-br from-white to-blue-50/50 dark:from-slate-900 dark:to-slate-900/50 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-3 opacity-10">
          <Sparkles size={80} className="text-blue-600" />
        </div>
        
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-base md:text-lg">
              <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <UserCheck size={18} />
              </div>
              Profile Completion
            </div>
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">{percentage}%</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Progress value={percentage} className="h-2 bg-blue-100 dark:bg-slate-800" />
            <p className="text-xs text-muted-foreground text-right">
              {12 - missingFields.length}/12 fields completed
            </p>
          </div>

          <div className="bg-white/60 dark:bg-slate-950/40 rounded-xl p-3 border border-slate-100 dark:border-slate-800 backdrop-blur-sm">
            <div className="flex items-start gap-2">
              <AlertCircle size={14} className="text-amber-500 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Complete your profile for accurate insights:</p>
                <div className="flex flex-wrap gap-1">
                  {missingFields.slice(0, 3).map((field, i) => (
                    <span key={i} className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-500 border border-slate-200 dark:border-slate-700">
                      {field}
                    </span>
                  ))}
                  {missingFields.length > 3 && (
                    <span className="text-[10px] px-1.5 py-0.5 text-slate-400">
                      +{missingFields.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
            onClick={() => navigate('/profile')}
          >
            Complete Profile <ChevronRight size={16} className="ml-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ProfileCompletionCard;
