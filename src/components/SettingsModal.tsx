import React, { useState } from 'react';
import { X, ArrowRight, Info, Globe, Moon, Sun, MessageSquare, Shield, Code, ChevronLeft } from 'lucide-react';
import { unit } from 'mathjs';
import { differenceInYears, differenceInMonths, differenceInDays, addDays, parseISO } from 'date-fns';
import { useAppContext } from '../lib/context';

type Section = 'menu' | 'Age' | 'Area' | 'BMI' | 'Date' | 'Data' | 'Discount' | 'Length' | 'Mass' | 'Numeral' | 'Speed' | 'Temperature' | 'Time' | 'Volume' | 'Developer Info' | 'Reports' | 'About' | 'Privacy';

const UNITS = {
    Area: ['m2', 'cm2', 'km2', 'inch2', 'ft2', 'acre', 'hectare'],
    Data: ['B', 'KB', 'MB', 'GB', 'TB'],
    Length: ['m', 'cm', 'mm', 'km', 'inch', 'ft', 'yd', 'mile'],
    Mass: ['kg', 'g', 'mg', 'lb', 'oz'],
    Speed: ['km/h', 'm/s', 'mph'],
    Temperature: ['degC', 'degF', 'K'],
    Time: ['s', 'min', 'h', 'day', 'week', 'month', 'year'],
    Volume: ['l', 'ml', 'm3', 'cm3', 'gallon', 'cup']
};

export default function SettingsModal({ onClose }: { onClose: () => void }) {
    const { theme, setTheme, lang, setLang, t } = useAppContext();
    const [section, setSection] = useState<Section>('menu');

    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
    const toggleLang = () => setLang(lang === 'bn' ? 'en' : 'bn');

    const renderMenu = () => (
        <div className="space-y-6">
            <div>
                <h3 className="text-xl font-bold text-green-500 mb-3">{t('otherCalcs')}</h3>
                <div className="space-y-2">
                    {['Age', 'Area', 'BMI', 'Date', 'Data', 'Discount', 'Length', 'Mass', 'Numeral', 'Speed', 'Temperature', 'Time', 'Volume'].map(calc => (
                        <details key={calc} className="group bg-bg-tertiary rounded-lg border border-border-subtle overflow-hidden">
                            <summary className="flex items-center justify-between p-3 hover:brightness-110 transition-colors text-left text-sm font-medium cursor-pointer list-none select-none">
                                {calc}
                                <ArrowRight className="w-4 h-4 text-text-secondary transition-transform group-open:rotate-90" />
                            </summary>
                            <div className="p-4 bg-bg-primary border-t border-border-subtle">
                                {['Area', 'Data', 'Length', 'Mass', 'Speed', 'Temperature', 'Time', 'Volume'].includes(calc) && <UnitConverter type={calc as keyof typeof UNITS} />}
                                {calc === 'Age' && <AgeCalculator />}
                                {calc === 'BMI' && <BMICalculator />}
                                {calc === 'Date' && <DateCalculator />}
                                {calc === 'Discount' && <DiscountCalculator />}
                                {calc === 'Numeral' && <NumeralCalculator />}
                            </div>
                        </details>
                    ))}
                </div>
            </div>
            
            <div>
                <h3 className="text-xl font-bold text-green-500 mb-3">{t('settingsInfo')}</h3>
                <div className="space-y-2">
                    <button onClick={toggleTheme} className="w-full flex items-center justify-between p-3 bg-bg-tertiary border border-border-subtle rounded-lg hover:brightness-110 transition-colors text-sm font-medium">
                        <span className="flex items-center gap-2">{theme === 'dark' ? <Moon className="w-4 h-4"/> : <Sun className="w-4 h-4"/>} {t('themeToggle')}</span> 
                        <span className="text-xs bg-bg-primary px-2 py-1 rounded text-text-secondary font-mono capitalize">{theme}</span>
                    </button>
                    <button onClick={toggleLang} className="w-full flex items-center justify-between p-3 bg-bg-tertiary border border-border-subtle rounded-lg hover:brightness-110 transition-colors text-sm font-medium">
                        <span className="flex items-center gap-2"><Globe className="w-4 h-4"/> {t('langToggle')}</span> 
                        <span className="text-xs bg-bg-primary px-2 py-1 rounded text-text-secondary font-mono uppercase">{lang}</span>
                    </button>
                    <button onClick={() => setSection('Reports')} className="w-full flex items-center gap-2 p-3 bg-bg-tertiary border border-border-subtle rounded-lg hover:brightness-110 transition-colors text-sm font-medium">
                        <MessageSquare className="w-4 h-4"/> {t('reports')}
                    </button>
                    <button onClick={() => setSection('About')} className="w-full flex items-center gap-2 p-3 bg-bg-tertiary border border-border-subtle rounded-lg hover:brightness-110 transition-colors text-sm font-medium">
                        <Info className="w-4 h-4"/> {t('about')}
                    </button>
                    <button onClick={() => setSection('Privacy')} className="w-full flex items-center gap-2 p-3 bg-bg-tertiary border border-border-subtle rounded-lg hover:brightness-110 transition-colors text-sm font-medium">
                        <Shield className="w-4 h-4"/> {t('privacy')}
                    </button>
                    <button onClick={() => setSection('Developer Info')} className="w-full flex items-center gap-2 p-3 bg-bg-tertiary border border-border-subtle rounded-lg hover:brightness-110 transition-colors text-sm font-medium text-green-500">
                        <Code className="w-4 h-4"/> {t('devInfo')}
                    </button>
                </div>
            </div>
        </div>
    );

    const renderDeveloperInfo = () => (
        <div className="text-center space-y-4">
            <h2 className="text-lg font-bold text-green-500 mb-1">{t('devInfo')}</h2>
            <p className="font-semibold mt-2 text-text-primary">Mingo</p>
            <p className="text-sm italic text-text-secondary mb-4">Powerfull Math Solver • Clean Design</p>

            <div className="flex flex-col gap-2 mb-4">
                <a href="https://mingo-calculetor.vercel.app" target="_blank" rel="noreferrer" className="bg-green-500 text-black font-medium py-2 px-3 rounded-md hover:bg-green-600 transition-colors">🌐 Facebook</a>
                <a href="https://mingo-calculetor.vercel.app" target="_blank" rel="noreferrer" className="bg-green-500 text-black font-medium py-2 px-3 rounded-md hover:bg-green-600 transition-colors">▶️ YouTube</a>
                <a href="https://mingo-calculetor.vercel.app" target="_blank" rel="noreferrer" className="bg-green-500 text-black font-medium py-2 px-3 rounded-md hover:bg-green-600 transition-colors">💻 Website</a>
            </div>

            <div className="border-t border-border-subtle pt-3 mt-3">
                <p className="text-sm text-text-secondary"><strong>Current Version:</strong> v2.0.0</p>
                <a href="https://mingo-calculetor.vercel.app/versions.html" target="_blank" rel="noreferrer" className="inline-block mt-2 py-1.5 px-3 bg-green-500/20 text-green-500 font-semibold rounded-md text-sm hover:bg-green-500/30 transition-colors">Check Update Version</a>
            </div>
        </div>
    );

    const renderTextPage = (title: string, content: string) => (
        <div className="space-y-4 text-text-primary">
            <h2 className="text-lg font-bold text-green-500">{title}</h2>
            <div className="whitespace-pre-wrap text-sm leading-relaxed">{content}</div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[2000] p-4 font-sans h-[100dvh]" onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
        }}>
            <div className="bg-bg-secondary rounded-xl flex flex-col max-h-[90vh] w-[500px] max-w-[100%] text-text-primary relative shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden border border-border-subtle">
                <div className="flex items-center justify-between p-4 border-b border-border-subtle shrink-0 bg-bg-secondary z-10 sticky top-0">
                    {section !== 'menu' ? (
                        <button onClick={() => setSection('menu')} className="p-1 rounded hover:bg-bg-tertiary transition-colors"><ChevronLeft className="w-6 h-6" /></button>
                    ) : (<div></div>)}
                    <h2 className="text-xl font-bold truncate max-w-[70%] text-center">
                        {section === 'menu' ? t('settings') : (t(section.toLowerCase()) || section)}
                    </h2>
                    <button onClick={onClose} className="p-1 rounded text-red-400 hover:text-red-500 hover:bg-bg-tertiary transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="p-4 overflow-y-auto w-full h-full flex-grow custom-scrollbar bg-bg-primary">
                    {section === 'menu' && renderMenu()}
                    {section === 'Developer Info' && renderDeveloperInfo()}
                    {section === 'Reports' && renderTextPage(t('reports'), "Please email us at mdmahbubsite@gmail.com with any bugs or feedback. We appreciate your input!")}
                    {section === 'About' && renderTextPage(t('about'), "Mingo is a powerful AI math solver that combines standard calculator functions with intelligent problem-solving capabilities using Google Gemini AI.")}
                    {section === 'Privacy' && renderTextPage(t('privacy'), "Your privacy is important to us. Math expressions and sketches are sent to Google Gemini API purely for solving purposes and are not used for tracking your personal information.")}
                </div>
            </div>
        </div>
    );
}

// Sub-components for specific calculators

function UnitConverter({ type }: { type: keyof typeof UNITS }) {
    const [val, setVal] = useState('1');
    const [fromUnit, setFromUnit] = useState(UNITS[type][0]);
    const [toUnit, setToUnit] = useState(UNITS[type][1] || UNITS[type][0]);
    
    let result = '';
    try {
        const v = parseFloat(val);
        if (!isNaN(v)) {
            result = unit(v, fromUnit).toNumber(toUnit).toLocaleString('fullwide', { maximumFractionDigits: 6 });
        }
    } catch(e) {
        result = 'Error';
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-text-secondary mb-1">From</label>
                    <input type="number" value={val} onChange={e => setVal(e.target.value)} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none focus:border-green-500"/>
                    <select value={fromUnit} onChange={e => setFromUnit(e.target.value)} className="mt-2 w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none">
                        {UNITS[type].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs text-text-secondary mb-1">To</label>
                    <div className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary font-mono min-h-[42px] break-all">{result}</div>
                    <select value={toUnit} onChange={e => setToUnit(e.target.value)} className="mt-2 w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none">
                        {UNITS[type].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );
}

function AgeCalculator() {
    const [dob, setDob] = useState('');
    const [res, setRes] = useState<{ years: number, months: number, days: number } | null>(null);

    const calc = () => {
        if (!dob) return;
        const d1 = parseISO(dob);
        const d2 = new Date();
        const years = differenceInYears(d2, d1);
        const dAfterYears = new Date(d1); dAfterYears.setFullYear(d1.getFullYear() + years);
        const months = differenceInMonths(d2, dAfterYears);
        const dAfterMonths = new Date(dAfterYears); dAfterMonths.setMonth(dAfterYears.getMonth() + months);
        const days = differenceInDays(d2, dAfterMonths);
        setRes({ years, months, days });
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs text-text-secondary mb-1">Date of Birth</label>
                <input type="date" value={dob} onChange={e => { setDob(e.target.value); setTimeout(calc, 50); }} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none focus:border-green-500 [color-scheme:dark]"/>
            </div>
            {res && (
                <div className="bg-bg-tertiary p-4 rounded-xl text-center space-y-2 border border-border-subtle">
                    <p className="text-sm text-text-secondary">Current Age</p>
                    <p className="text-3xl font-bold text-green-500">{res.years}</p>
                    <p className="text-lg text-text-primary">{res.months} months, {res.days} days</p>
                </div>
            )}
        </div>
    );
}

function BMICalculator() {
    const [h, setH] = useState('170');
    const [w, setW] = useState('70');
    const [res, setRes] = useState<number | null>(null);

    const calc = () => {
        const hm = parseFloat(h)/100;
        const wm = parseFloat(w);
        if (hm > 0 && wm > 0) setRes(wm / (hm * hm));
    };

    const getStatus = (bmi: number) => {
        if (bmi < 18.5) return 'Underweight';
        if (bmi < 25) return 'Normal weight';
        if (bmi < 30) return 'Overweight';
        return 'Obese';
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-text-secondary mb-1">Height (cm)</label>
                    <input type="number" value={h} onChange={e => { setH(e.target.value); setTimeout(calc, 50); }} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none"/>
                </div>
                <div>
                    <label className="block text-xs text-text-secondary mb-1">Weight (kg)</label>
                    <input type="number" value={w} onChange={e => { setW(e.target.value); setTimeout(calc, 50); }} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none"/>
                </div>
            </div>
            <button onClick={calc} className="w-full p-2 bg-green-500 text-black font-bold rounded hover:bg-green-600 transition-colors">Calculate</button>
            {res !== null && (
                <div className="bg-bg-tertiary p-4 rounded-xl text-center border border-border-subtle">
                    <p className="text-sm text-text-secondary">Your BMI</p>
                    <p className="text-3xl font-bold text-green-500">{res.toFixed(1)}</p>
                    <p className="text-lg text-text-primary mt-1">{getStatus(res)}</p>
                </div>
            )}
        </div>
    );
}

function DateCalculator() {
    const [d, setD] = useState('');
    const [add, setAdd] = useState('0');
    const [res, setRes] = useState('');

    const calc = () => {
        if (!d) return;
        const date = parseISO(d);
        const num = parseInt(add) || 0;
        setRes(addDays(date, num).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'}));
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-xs text-text-secondary mb-1">Initial Date</label>
                <input type="date" value={d} onChange={e => setD(e.target.value)} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none [color-scheme:dark]"/>
            </div>
            <div>
                <label className="block text-xs text-text-secondary mb-1">Add/Subtract Days</label>
                <input type="number" value={add} onChange={e => setAdd(e.target.value)} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none"/>
            </div>
            <button onClick={calc} className="w-full p-2 bg-green-500 text-black font-bold rounded hover:bg-green-600 transition-colors">Calculate</button>
            {res && (
                <div className="bg-bg-tertiary p-4 rounded-xl text-center font-semibold text-green-500 text-lg border border-border-subtle">
                    {res}
                </div>
            )}
        </div>
    );
}

function DiscountCalculator() {
    const [price, setP] = useState('100');
    const [disc, setD] = useState('10');
    
    const pV = parseFloat(price) || 0;
    const dV = parseFloat(disc) || 0;
    const final = pV - (pV * (dV/100));

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-text-secondary mb-1">Original Price</label>
                    <input type="number" value={price} onChange={e => setP(e.target.value)} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none"/>
                </div>
                <div>
                    <label className="block text-xs text-text-secondary mb-1">Discount %</label>
                    <input type="number" value={disc} onChange={e => setD(e.target.value)} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none"/>
                </div>
            </div>
            <div className="bg-bg-tertiary p-4 rounded-xl text-center space-y-2 border border-border-subtle">
                <p className="text-sm text-text-secondary">Final Price</p>
                <p className="text-3xl font-bold text-green-500">{final.toFixed(2)}</p>
                <p className="text-sm text-text-secondary">You Save: {(pV - final).toFixed(2)}</p>
            </div>
        </div>
    );
}

function NumeralCalculator() {
    const [val, setVal] = useState('10');
    const [baseFrom, setBaseFrom] = useState('10');
    const [baseTo, setBaseTo] = useState('2');
    const [res, setRes] = useState('');

    const calc = () => {
        try {
            const parsed = parseInt(val, parseInt(baseFrom));
            if (isNaN(parsed)) setRes('Invalid input');
            else setRes(parsed.toString(parseInt(baseTo)).toUpperCase());
        } catch {
            setRes('Error');
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-text-secondary mb-1">From Base</label>
                    <select value={baseFrom} onChange={e => { setBaseFrom(e.target.value); setTimeout(calc, 50); }} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none">
                        <option value="2">Binary (2)</option>
                        <option value="8">Octal (8)</option>
                        <option value="10">Decimal (10)</option>
                        <option value="16">Hexadecimal (16)</option>
                    </select>
                    <input type="text" value={val} onChange={e => { setVal(e.target.value); setTimeout(calc, 50); }} className="mt-2 w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none font-mono uppercase"/>
                </div>
                <div>
                    <label className="block text-xs text-text-secondary mb-1">To Base</label>
                    <select value={baseTo} onChange={e => { setBaseTo(e.target.value); setTimeout(calc, 50); }} className="w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary focus:outline-none">
                        <option value="2">Binary (2)</option>
                        <option value="8">Octal (8)</option>
                        <option value="10">Decimal (10)</option>
                        <option value="16">Hexadecimal (16)</option>
                    </select>
                    <div className="mt-2 w-full p-2 bg-bg-secondary rounded border border-border-subtle text-text-primary font-mono min-h-[42px] break-all uppercase">{res}</div>
                </div>
            </div>
            <button onClick={calc} className="w-full p-2 bg-green-500 text-black font-bold rounded hover:bg-green-600 transition-colors">Convert</button>
        </div>
    );
}
