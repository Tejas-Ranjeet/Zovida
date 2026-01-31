import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Pill, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';

import { endpoints } from '@/lib/api';

interface MedicationVisit {
  visit_id: number;
  visit_date: string;
  visit_number: number;
  medicines: string[];
}

const MedicationTimelinePage: React.FC = () => {
  const { t } = useTranslation();
  const [timeline, setTimeline] = useState<MedicationVisit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedVisit, setExpandedVisit] = useState<number | null>(null);

  useEffect(() => {
    fetchMedicationTimeline();
  }, []);

  const fetchMedicationTimeline = async () => {
    try {
      setIsLoading(true);
      const userId = localStorage.getItem('zovida_user_id') || '1';
      const response = await fetch(endpoints.prescriptions.timeline(userId));
      
      if (response.ok) {
        const data = await response.json();
        setTimeline(data.timeline || []);
      }
    } catch (error) {
      console.error('Failed to fetch medication timeline:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVisitExpand = (visitId: number) => {
    setExpandedVisit(expandedVisit === visitId ? null : visitId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-[calc(8rem+env(safe-area-inset-bottom,0px))] md:pb-24 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[10%] right-[-10%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-[150px] animate-pulse delay-1000" />
      </div>

      <Header title="Medication Timeline" showBack />

      <main className="container max-w-4xl px-4 pt-28 pb-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-2">
            Your Medication History
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Track your prescriptions across doctor visits and monitor interactions
          </p>
        </motion.div>

        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center items-center py-12"
          >
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading your medication history...</p>
            </div>
          </motion.div>
        ) : timeline.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Pill className="h-16 w-16 mx-auto text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              No medication history yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Your medication visits will appear here after you scan your first prescription
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            {timeline.map((visit) => (
              <motion.div
                key={visit.visit_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * timeline.indexOf(visit) }}
              >
                <Card className="border-none shadow-lg rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-xl text-primary">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            Doctor Visit #{visit.visit_number}
                          </CardTitle>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {formatDate(visit.visit_date)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleVisitExpand(visit.visit_id)}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        {expandedVisit === visit.visit_id ? (
                          <ChevronUp size={20} className="text-slate-500 dark:text-slate-400" />
                        ) : (
                          <ChevronDown size={20} className="text-slate-500 dark:text-slate-400" />
                        )}
                      </button>
                    </div>
                  </CardHeader>
                  {expandedVisit === visit.visit_id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <CardContent>
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                          Medications Detected
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {visit.medicines.map((medicine, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800"
                            >
                              <Pill size={16} className="text-primary shrink-0" />
                              <span className="text-sm font-medium text-slate-900 dark:text-white">
                                {medicine}
                              </span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </motion.div>
                  )}
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default MedicationTimelinePage;
