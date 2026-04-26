import React, { useState, useEffect, useRef } from 'react';
import { evaluate } from 'mathjs';
import { Delete, Sparkles } from 'lucide-react';
import { solveTextMathPrompt } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAppContext } from '../lib/context';

export default function ScientificCalculator({ onError }: { onError: (title: string, msg: string) => void }) {
    const { t } = useAppContext();
    const [expr, setExpr] = useState('');
    const [result, setResult] = useState('');
    const [isEvaluated, setIsEvaluated] = useState(false);
    const [isExplaining, setIsExplaining] = useState(false);
    const [explanation, setExplanation] = useState<string | null>(null);
    const [showExplanationModal, setShowExplanationModal] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const handleInput = (val: string) => {
        setExplanation(null);
        setIsEvaluated(false);
        setExpr(e => e + val);
    };

    const handleAISolve = async (problemExpr: string, preCalculatedResult: string | null = null) => {
        setIsExplaining(true);
        if (!preCalculatedResult) {
            setResult('...');
            setIsEvaluated(true);
        }
        try {
            const query = preCalculatedResult ? `${problemExpr} = ${preCalculatedResult}` : problemExpr;
            const aiResponse = await solveTextMathPrompt(query) || '';
            
            const parts = aiResponse.split(/---DETAILS---/i, 2);
            let shortSolution = preCalculatedResult || '...';
            let detailedSolution = "No detailed steps found.";

            if (parts.length === 2) {
                shortSolution = parts[0].trim().replace(/^(Answer:|উত্তর:)\s*/i, '');
                detailedSolution = parts[1].trim();
            } else {
                 shortSolution = aiResponse.split('\n')[0].trim().replace(/^(Answer:|উত্তর:)\s*/i, '');
                 detailedSolution = "No detailed steps found.";
            }

            if (detailedSolution.includes('No detailed steps needed') || detailedSolution.includes('কোন বিস্তারিত ধাপের প্রয়োজন নেই')) {
                detailedSolution = '';
            }

            if (!preCalculatedResult) {
                setResult(shortSolution);
            }
            setExplanation(detailedSolution || t('noDetails'));
            if (preCalculatedResult !== null) {
                setShowExplanationModal(true);
            }
            
            if (auth.currentUser) {
                const historyPath = `artifacts/mingo/users/${auth.currentUser.uid}/calculator_history`;
                await addDoc(collection(db, historyPath), {
                    problem: query,
                    short: shortSolution,
                    detailed: detailedSolution,
                    type: 'text',
                    mode: 'text',
                    timestamp: serverTimestamp()
                });
            }
        } catch (error: any) {
            if (!preCalculatedResult) setResult('Error');
            onError(t('errorTitle') || 'Error', error.message || 'Failed to explain.');
        } finally {
            setIsExplaining(false);
        }
    };

    const calculate = () => {
        try {
            if (!expr.trim()) return;
            const evalStr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi');
            const res = evaluate(evalStr);
            const finalRes = typeof res === 'number' ? Number.parseFloat(res.toFixed(10)).toString() : String(res);
            setResult(finalRes);
            setIsEvaluated(true);
        } catch (error: any) {
            handleAISolve(expr, null);
        }
    };

    const clear = () => {
        setExpr('');
        setResult('');
        setIsEvaluated(false);
        setExplanation(null);
    };

    const backspace = () => {
        setExpr(e => e.slice(0, -1));
        setIsEvaluated(false);
        setExplanation(null);
    };

    const buttons = [
        { label: 'sin', val: 'sin(', type: 'func' }, { label: 'cos', val: 'cos(', type: 'func' }, { label: 'tan', val: 'tan(', type: 'func' }, { label: 'log', val: 'log10(', type: 'func' },
        { label: 'ln', val: 'log(', type: 'func' }, { label: '√', val: 'sqrt(', type: 'func' }, { label: '^', val: '^', type: 'func' }, { label: 'π', val: 'pi', type: 'func' },
        { label: '(', val: '(', type: 'func' }, { label: ')', val: ')', type: 'func' }, { label: '%', val: '%', type: 'func' }, { label: '÷', val: '÷', type: 'op' },
        { label: '7', val: '7', type: 'num' }, { label: '8', val: '8', type: 'num' }, { label: '9', val: '9', type: 'num' }, { label: '×', val: '×', type: 'op' },
        { label: '4', val: '4', type: 'num' }, { label: '5', val: '5', type: 'num' }, { label: '6', val: '6', type: 'num' }, { label: '−', val: '−', type: 'op' },
        { label: '1', val: '1', type: 'num' }, { label: '2', val: '2', type: 'num' }, { label: '3', val: '3', type: 'num' }, { label: '+', val: '+', type: 'op' },
        { label: 'C', val: 'C', type: 'action' }, { label: '0', val: '0', type: 'num' }, { label: '.', val: '.', type: 'num' }, { label: '=', val: '=', type: 'primary' }
    ];

    const getBtnClass = (type: string) => {
        if (type === 'primary') return 'bg-green-500 text-black hover:bg-green-600';
        if (type === 'action') return 'bg-red-500 text-white hover:bg-red-600';
        if (type === 'op') return 'bg-green-500 text-black hover:bg-green-600';
        if (type === 'func') return 'bg-bg-tertiary text-text-primary hover:brightness-110';
        return 'bg-bg-secondary border border-border-subtle text-text-primary hover:brightness-110';
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            calculate();
        } else if (e.key !== 'Enter') {
            setExplanation(null);
            setIsEvaluated(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-bg-primary w-full" style={{ maxHeight: '100%' }}>
            
            <div className="flex-none bg-bg-secondary p-4 rounded-xl shadow-inner text-right border-2 border-border-subtle mb-2 relative overflow-hidden flex flex-col justify-end min-h-[96px]">
                <div className="text-text-secondary text-sm overflow-x-auto whitespace-nowrap scrollbar-hide mb-1">{expr || '\u00A0'}</div>
                <div className="text-4xl font-bold text-text-primary overflow-x-auto whitespace-nowrap scrollbar-hide">{result || '\u00A0'}</div>
                
                {isEvaluated && expr && result !== '...' && result !== 'Error' && (
                    <button 
                        onClick={() => {
                            if (explanation) setShowExplanationModal(true);
                            else handleAISolve(expr, result);
                        }} 
                        disabled={isExplaining}
                        className="absolute bottom-2 left-2 flex items-center gap-1 text-xs px-2 py-1 bg-blue-500/20 text-blue-500 hover:bg-blue-500/30 rounded font-semibold transition-colors z-10"
                    >
                        <Sparkles className="w-3 h-3" />
                        {isExplaining ? t('loading') : t('explainTitle')}
                    </button>
                )}
            </div>

            {/* Modal for explanation */}
            {showExplanationModal && explanation && (
                <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowExplanationModal(false)}>
                    <div className="bg-bg-secondary w-full max-w-sm rounded-2xl shadow-2xl border border-border-subtle p-5 max-h-[80%] flex flex-col" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-lg font-bold text-blue-400">{t('explainTitle') || 'Explanation'}</h4>
                            <button onClick={() => setShowExplanationModal(false)} className="p-1 text-text-secondary hover:text-text-primary rounded-full hover:bg-bg-tertiary transition-colors">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>
                        <div className="overflow-y-auto custom-scrollbar flex-1 pr-1">
                            <p className="text-base text-text-primary whitespace-pre-wrap font-sans leading-relaxed">{explanation}</p>
                        </div>
                    </div>
                </div>
            )}
            
            <div className="flex-none flex gap-2 mb-2">
                <textarea 
                    ref={inputRef}
                    type="text" 
                    rows={2}
                    value={expr} 
                    onChange={e => {
                        setExpr(e.target.value.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−'));
                    }} 
                    className="flex-grow p-3 bg-bg-secondary border border-border-subtle text-text-primary rounded-xl focus:outline-none focus:border-green-500 transition-colors font-mono resize-none custom-scrollbar"
                    placeholder={t('typeExpr')}
                    onKeyDown={handleKeyDown}
                />
                <button onClick={backspace} className="p-3 bg-red-500 focus:bg-red-600 text-white rounded-xl hover:bg-red-600 transition-colors shrink-0 flex items-center justify-center h-full min-h-[60px]">
                    <Delete className="w-6 h-6" />
                </button>
            </div>

            <div className="flex-1 grid grid-cols-4 gap-2 pb-2 min-h-0">
                {buttons.map((btn, i) => (
                    <button
                        key={i}
                        onClick={() => {
                            if (btn.val === 'C') clear();
                            else if (btn.val === '=') calculate();
                            else handleInput(btn.val);
                            inputRef.current?.focus();
                        }}
                        className={`w-full h-full rounded-xl font-semibold text-[17px] active:scale-95 transition-transform flex items-center justify-center ${getBtnClass(btn.type)} min-h-[36px]`}
                    >
                        {btn.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
