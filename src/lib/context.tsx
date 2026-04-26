import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark';
type Language = 'en' | 'bn';

interface AppContextType {
    theme: Theme;
    setTheme: (t: Theme) => void;
    lang: Language;
    setLang: (l: Language) => void;
    t: (key: string) => string;
}

const translations = {
    en: {
        calc: 'Calculator',
        sketch: 'Smart Board',
        history: 'History',
        settings: 'Settings & Tools',
        otherCalcs: 'Other Calculators',
        settingsInfo: 'Settings & Info',
        themeToggle: 'Dark / Light Mode',
        langToggle: 'Language',
        reports: 'Reports / Feedback',
        about: 'About',
        privacy: 'Privacy Policy',
        devInfo: 'Developer Info',
        close: 'Close',
        save: 'Save',
        clear: 'Clear',
        scanSolve: 'Scan & Solve',
        solve: 'Solve',
        solving: 'Solving...',
        sketchSub: '**Smart Board:** Draw your math problem here and we will scan and solve it.',
        calcSub: 'Calculate simple and scientific expressions.',
        typeExpr: 'Type expression...',
        historyTitle: 'Solution History',
        noHistory: 'No history found.',
        loading: 'Loading...',
        mode: 'Mode',
        q: 'Q',
        ans: 'Ans',
        details: 'Explanation',
        explainTitle: 'Explain',
        noDetails: 'No detailed steps needed.',
        sketchSubtitle: '**Smart Board:** Draw your math problem here and we will scan and solve it.',
        size: 'Size',
        solutionPlaceholder: 'Solution will be shown here.'
    },
    bn: {
        calc: 'ক্যালকুলেটর',
        sketch: 'স্মার্ট বোর্ড',
        history: 'ইতিহাস',
        settings: 'সেটিংস ও টুলস',
        otherCalcs: 'অন্যান্য ক্যালকুলেটর',
        settingsInfo: 'সেটিংস ও তথ্য',
        themeToggle: 'ডার্ক / লাইট মোড',
        langToggle: 'ভাষা',
        reports: 'রিপোর্ট / মতামত',
        about: 'আমাদের সম্পর্কে',
        privacy: 'প্রাইভেসি পলিসি',
        devInfo: 'ডেভেলপার তথ্য',
        close: 'বন্ধ করুন',
        save: 'সেভ',
        clear: 'মুছে ফেলো',
        scanSolve: 'স্ক্যান ও সমাধান',
        solve: 'সমাধান',
        solving: 'সমাধান করা হচ্ছে...',
        sketchSub: '**স্মার্ট বোর্ড:** আপনার হাতে লেখা গণিত সমস্যাটি এখানে আঁকুন। আমরা স্ক্যান করে সমাধান করে দেব।',
        calcSub: 'সাধারণ এবং বৈজ্ঞানিক হিসাব করুন।',
        typeExpr: 'সমীকরণ লিখুন...',
        historyTitle: 'সমাধানের ইতিহাস',
        noHistory: 'কোন ইতিহাস পাওয়া যায়নি।',
        loading: 'লোড হচ্ছে...',
        mode: 'মোড',
        q: 'প্রশ্ন',
        ans: 'উত্তর',
        details: 'বিস্তারিত',
        explainTitle: 'বিস্তারিত',
        noDetails: 'কোন বিস্তারিত ধাপের প্রয়োজন নেই.',
        sketchSubtitle: '**স্মার্ট বোর্ড:** আপনার হাতে লেখা গণিত সমস্যাটি এখানে আঁকুন। আমরা স্ক্যান করে সমাধান করে দেব।',
        size: 'আকার',
        solutionPlaceholder: 'সমাধান এখানে দেখানো হবে।'
    }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>('dark');
    const [lang, setLang] = useState<Language>('bn');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const t = (key: string) => {
        // @ts-ignore
        return translations[lang][key] || key;
    };

    return (
        <AppContext.Provider value={{ theme, setTheme, lang, setLang, t }}>
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within a AppProvider');
    }
    return context;
}
