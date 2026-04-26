import React, { useState, useEffect, useRef } from 'react';
import { solveSketchMathPrompt } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Copy, Check, ZoomIn, ZoomOut, Move, Eraser, Pen, Palette } from 'lucide-react';
import { useAppContext } from '../lib/context';

const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button onClick={handleCopy} className="text-text-secondary hover:text-text-primary transition-colors absolute top-2 right-2" title="Copy">
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
        </button>
    );
};

export default function SketchMode({ onError }: { onError: (title: string, msg: string) => void }) {
    const { t } = useAppContext();
    const [loading, setLoading] = useState(false);
    const [solution, setSolution] = useState<{ short: string, detailed: string, problem: string } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    const [penSize, setPenSize] = useState(5);
    const [tool, setTool] = useState<'pen' | 'eraser' | 'pan'>('pen');
    const [color, setColor] = useState('#000000');
    const [scale, setScale] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    
    const isDrawing = useRef(false);
    const lastPos = useRef({ x: 0, y: 0 });

    const setupCanvasContent = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#000000';
    };

    useEffect(() => {
        setupCanvasContent();
        const handleResize = () => {
            const canvas = canvasRef.current;
            const container = canvas?.parentElement;
            if (canvas && container) {
                // save contents
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = canvas.width;
                tempCanvas.height = canvas.height;
                tempCanvas.getContext('2d')?.drawImage(canvas, 0, 0);

                canvas.width = container.clientWidth;
                canvas.height = 300;
                
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(tempCanvas, 0, 0);
                    ctx.lineJoin = 'round';
                    ctx.lineCap = 'round';
                    ctx.strokeStyle = '#000000';
                }
            }
        };
        handleResize(); // set initial width
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const getCoords = (e: any, isTouch: boolean) => {
        const canvas = canvasRef.current;
        if (!canvas) return [0, 0];
        const rect = canvas.getBoundingClientRect();
        let clientX, clientY;

        if (isTouch) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        return [
            (clientX - rect.left) / scale,
            (clientY - rect.top) / scale
        ];
    };

    const startDrawing = (e: any, isTouch: boolean) => {
        isDrawing.current = true;
        if (tool === 'pan') {
            const clientX = isTouch ? e.touches[0].clientX : e.clientX;
            const clientY = isTouch ? e.touches[0].clientY : e.clientY;
            lastPos.current = { x: clientX, y: clientY };
        } else {
            const [x, y] = getCoords(e, isTouch);
            lastPos.current = { x, y };
        }
    };

    const draw = (e: any) => {
        if (!isDrawing.current || !canvasRef.current) return;
        e.preventDefault();
        
        const isTouch = e.touches && e.touches.length > 0;
        
        if (tool === 'pan') {
            const clientX = isTouch ? e.touches[0].clientX : e.clientX;
            const clientY = isTouch ? e.touches[0].clientY : e.clientY;
            setPan(p => ({
                x: p.x + (clientX - lastPos.current.x),
                y: p.y + (clientY - lastPos.current.y)
            }));
            lastPos.current = { x: clientX, y: clientY };
            return;
        }

        const [currentX, currentY] = getCoords(e, isTouch);
        
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
            ctx.lineWidth = tool === 'eraser' ? penSize * 2 : penSize;
            ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
            ctx.beginPath();
            ctx.moveTo(lastPos.current.x, lastPos.current.y);
            ctx.lineTo(currentX, currentY);
            ctx.stroke();
        }
        lastPos.current = { x: currentX, y: currentY };
    };

    const stopDrawing = () => {
        isDrawing.current = false;
    };

    const resetCanvas = () => {
        setupCanvasContent();
        setSolution(null);
        setScale(1);
        setPan({ x: 0, y: 0 });
    };

    const saveCanvas = () => {
        if (!canvasRef.current) return;
        try {
            const url = canvasRef.current.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            a.download = 'sketch_math_problem.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (e) {
            onError("Error", "Failed to save sketch");
        }
    };

    const getCanvasBase64 = () => {
        if (!canvasRef.current) return '';
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) return '';
        tempCanvas.width = canvasRef.current.width;
        tempCanvas.height = canvasRef.current.height;
        
        tempCtx.fillStyle = '#ffffff';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.drawImage(canvasRef.current, 0, 0);

        return tempCanvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    };

    const solve = async () => {
        const base64Image = getCanvasBase64();
        if (base64Image.length < 1000) {
            onError("Error", "Please sketch a math problem in the canvas.");
            return;
        }

        setLoading(true);
        setSolution(null);
        try {
            const text = await solveSketchMathPrompt(base64Image);
            
            const parts = text.split('\n---DETAILS---\n', 2);
            let shortSolution = "No answer";
            let detailedSolution = "No detailed steps found.";
            let problemStatement = "Handwritten problem";

            if (parts.length === 2) {
                const preDetails = parts[0].trim().split('\n');
                problemStatement = preDetails.length > 0 ? preDetails[0].trim() : 'Handwritten problem';
                shortSolution = preDetails.length > 1 ? preDetails.slice(1).join('\n').trim() : preDetails[0].trim();
                detailedSolution = parts[1].trim();
            } else {
                 shortSolution = text.split('\n')[0].trim();
                 detailedSolution = "No detailed steps found.";
            }

            if (detailedSolution.includes('No detailed steps needed') || detailedSolution.includes('কোন বিস্তারিত ধাপের প্রয়োজন নেই')) {
                detailedSolution = '';
            }
            
            setSolution({ short: shortSolution, detailed: detailedSolution, problem: problemStatement });

            // Save to Firebase
            if (auth.currentUser) {
                const historyPath = `artifacts/mingo/users/${auth.currentUser.uid}/calculator_history`;
                await addDoc(collection(db, historyPath), {
                    problem: problemStatement,
                    short: shortSolution,
                    detailed: detailedSolution,
                    mode: 'sketch',
                    timestamp: serverTimestamp()
                });
            }
        } catch (error: any) {
            console.error("Sketch Mode Error:", error);
            onError("API Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (solution && window.MathJax && containerRef.current) {
            window.MathJax.typesetPromise([containerRef.current]).catch((err: any) => console.error("MathJax error:", err));
        }
    }, [solution]);

    return (
        <div className="space-y-4 pb-20 h-full overflow-y-auto custom-scrollbar px-1">
            <div className="space-y-4">
                <p className="text-sm font-medium text-text-secondary">{t('sketchSubtitle')}</p>
                
                <div className="flex items-center justify-center flex-wrap gap-2 mb-2 bg-bg-secondary p-2 rounded-xl shadow-sm border border-border-subtle">
                    <button onClick={() => setTool('pen')} className={`p-2 rounded-lg transition-colors ${tool === 'pen' ? 'bg-green-500 text-black' : 'text-text-primary hover:bg-bg-tertiary'}`} title="Pen"><Pen className="w-5 h-5"/></button>
                    <button onClick={() => setTool('eraser')} className={`p-2 rounded-lg transition-colors ${tool === 'eraser' ? 'bg-green-500 text-black' : 'text-text-primary hover:bg-bg-tertiary'}`} title="Eraser"><Eraser className="w-5 h-5"/></button>
                    <button onClick={() => setTool('pan')} className={`p-2 rounded-lg transition-colors ${tool === 'pan' ? 'bg-green-500 text-black' : 'text-text-primary hover:bg-bg-tertiary'}`} title="Pan"><Move className="w-5 h-5"/></button>
                    
                    <div className="w-px h-6 bg-border-strong mx-1"></div>
                    
                    <label className={`w-8 h-8 rounded-full border-2 shrink-0 cursor-pointer flex items-center justify-center transition-transform hover:scale-110 ${tool === 'pen' ? 'border-white scale-110' : 'border-transparent'}`} style={{ backgroundColor: color }} title="Color">
                        <input type="color" value={color} onChange={e => { setColor(e.target.value); setTool('pen'); }} className="absolute opacity-0 w-8 h-8 cursor-pointer" />
                        <Palette className="w-4 h-4 text-white mix-blend-difference pointer-events-none" />
                    </label>

                    <div className="w-px h-6 bg-border-strong mx-1"></div>

                    <div className="flex items-center space-x-2 shrink-0">
                        <button onClick={() => setScale(s => Math.min(s + 0.25, 3))} className="p-2 rounded-lg text-text-primary hover:bg-bg-tertiary transition-colors" title="Zoom In"><ZoomIn className="w-5 h-5"/></button>
                        <span className="text-xs font-mono text-text-secondary w-8 text-center">{Math.round(scale * 100)}%</span>
                        <button onClick={() => setScale(s => Math.max(s - 0.25, 0.5))} className="p-2 rounded-lg text-text-primary hover:bg-bg-tertiary transition-colors" title="Zoom Out"><ZoomOut className="w-5 h-5"/></button>
                    </div>
                </div>

                <div id="canvas-container" className="relative bg-white rounded-xl shadow-lg border-2 border-dashed border-border-strong overflow-hidden h-[300px]">
                    <canvas 
                        ref={canvasRef}
                        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`, transformOrigin: '0 0' }}
                        className={`w-full h-full absolute top-0 left-0 touch-none ${tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'}`}
                        onMouseDown={(e) => startDrawing(e, false)}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseOut={stopDrawing}
                        onTouchStart={(e) => startDrawing(e, true)}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                    ></canvas>
                </div>
                
                <div className="flex items-center space-x-4">
                    <label htmlFor="pen-size" className="text-sm font-medium text-text-primary whitespace-nowrap">{t('size')}:</label>
                    <input 
                        type="range" 
                        id="pen-size" 
                        min="1" 
                        max="10" 
                        value={penSize} 
                        onChange={e => setPenSize(parseInt(e.target.value))}
                        className="flex-grow h-2 bg-bg-tertiary rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-text-primary font-bold w-6 text-right">{penSize}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                    <button className="py-2 px-4 rounded-lg font-semibold text-white shadow-md active:translate-y-px transition-all bg-blue-500 hover:bg-blue-600" onClick={saveCanvas}>{t('save')}</button>
                    <button className="py-2 px-4 rounded-lg font-semibold text-white shadow-md active:translate-y-px transition-all bg-red-500 hover:bg-red-600" onClick={resetCanvas}>{t('clear')}</button>
                    <button 
                        className="py-2 px-4 rounded-lg font-semibold text-black shadow-md active:translate-y-px transition-all bg-green-500 hover:bg-green-600 disabled:opacity-50" 
                        onClick={solve}
                        disabled={loading}
                    >
                        {t('scanSolve')}
                    </button>
                </div>
            </div>

            <div ref={containerRef} className="space-y-4">
                {loading && (
                        <div className="text-center text-green-500 font-semibold">
                            {t('loading')}...
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mt-2"></div>
                        </div>
                    )}
                    {solution ? (
                        <div className="bg-bg-secondary p-4 rounded-xl text-text-primary min-h-[50px] whitespace-pre-wrap relative overflow-hidden border border-border-subtle">
                            <CopyButton text={`${t('q')}: ${solution.problem}\n\n${t('ans')}: ${solution.short}\n\n${solution.detailed ? `${t('details')}:\n${solution.detailed}` : ''}`} />
                            <div className="text-sm font-medium text-text-secondary mb-2 pr-8">{t('q')}: {solution.problem}</div>
                            <div className="text-lg font-bold text-green-500 mb-3 pr-8">{solution.short}</div>
                            
                            <details className="bg-bg-tertiary p-3 rounded-lg cursor-pointer group">
                                <summary className="font-semibold text-text-secondary hover:text-text-primary transition-colors flex justify-between items-center list-none select-none">
                                    <span>{t('details')}</span>
                                    <span className="text-xs group-open:hidden">▼</span>
                                    <span className="text-xs hidden group-open:inline">▲</span>
                                </summary>
                                <div className="mt-2 text-sm text-text-primary whitespace-pre-wrap relative font-serif">
                                    {solution.detailed || t('noDetails')}
                                </div>
                            </details>
                        </div>
                    ) : !loading && (
                        <div className="bg-bg-secondary p-4 rounded-xl text-text-primary min-h-[50px] whitespace-pre-wrap border border-border-subtle flex items-center justify-center">
                            <p className="text-center text-text-secondary">{t('solutionPlaceholder')}</p>
                        </div>
                    )}
                </div>
        </div>
    );
}
