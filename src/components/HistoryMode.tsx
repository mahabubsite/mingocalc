import React, { useEffect, useState, useRef } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Copy, Check } from 'lucide-react';
import { useAppContext } from '../lib/context';

const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button onClick={handleCopy} className="text-text-secondary hover:text-text-primary transition-colors absolute top-4 right-4" title="Copy">
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
        </button>
    );
};

export default function HistoryMode({ onError }: { onError: (title: string, msg: string) => void }) {
    const { t, lang } = useAppContext();
    const [historyList, setHistoryList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!auth.currentUser) {
            setLoading(false);
            return;
        }

        const historyPath = `artifacts/mingo/users/${auth.currentUser.uid}/calculator_history`;
        const q = query(collection(db, historyPath), orderBy("timestamp", "desc"));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setHistoryList(items);
            setLoading(false);
        }, (error) => {
            console.error("History listener error:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [onError]);

    useEffect(() => {
        if (historyList.length > 0 && window.MathJax && containerRef.current) {
            window.MathJax.typesetPromise([containerRef.current]).catch((err: any) => console.error("MathJax error:", err));
        }
    }, [historyList]);

    return (
        <div className="space-y-4 h-full flex flex-col">
            <h2 className="text-xl font-bold mb-4 flex-none">{t('historyTitle')}</h2>
            <div ref={containerRef} className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pb-[100px]">
                {loading ? (
                    <p className="text-center text-text-secondary">{t('loading')}</p>
                ) : historyList.length === 0 ? (
                    <p className="text-center text-text-secondary">{t('noHistory')}</p>
                ) : (
                    historyList.map(item => {
                        const dateObj = item.timestamp?.toDate ? item.timestamp.toDate() : (item.timestamp ? new Date(item.timestamp) : new Date());
                        const date = dateObj instanceof Date && !isNaN(dateObj.valueOf()) ? dateObj.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US') : '';
                        
                        // Handle legacy data structure
                        let problem = item.problem || '';
                        let shortAns = item.short || '';
                        let detailedAns = item.detailed || '';

                        if (item.solution) {
                            const parts = String(item.solution).split('---DETAILS---');
                            shortAns = shortAns || parts[0]?.trim() || '';
                            detailedAns = detailedAns || parts[1]?.trim() || '';
                        }
                        
                        if (detailedAns.includes('কোন বিস্তারিত ধাপের প্রয়োজন নেই') || detailedAns.includes('No detailed steps needed')) {
                            detailedAns = t('noDetails');
                        }

                        return (
                            <div key={item.id} className="bg-bg-secondary p-4 rounded-xl shadow-md border border-border-subtle space-y-2 relative overflow-hidden">
                                <CopyButton text={`${t('q')}: ${problem}\n\n${t('ans')}: ${shortAns}\n\n${detailedAns ? `${t('details')}:\n${detailedAns}` : ''}`} />
                                <p className="text-sm font-light text-text-secondary pr-8">{t('mode')}: {item.type} | {date}</p>
                                <p className="font-semibold text-text-primary break-words mb-2 pr-8">{t('q')}: {problem}</p>
                                <div className="text-lg font-bold text-green-500 mb-2 pr-8">{t('ans')}: {shortAns}</div>

                                    <details className="bg-bg-tertiary p-3 rounded-lg cursor-pointer group">
                                        <summary className="font-semibold text-text-secondary hover:text-text-primary transition-colors flex justify-between items-center list-none select-none">
                                            <span>{t('details')}</span>
                                            <span className="text-xs group-open:hidden">▼</span>
                                            <span className="text-xs hidden group-open:inline">▲</span>
                                        </summary>
                                        <div className="mt-2 text-sm text-text-primary whitespace-pre-wrap font-serif border-t border-border-subtle pt-2">
                                            {detailedAns || t('noDetails')}
                                        </div>
                                    </details>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
