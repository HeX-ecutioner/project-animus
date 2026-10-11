import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AnimusLifecycleState, PersonaID, MemoryID } from './types';

interface AnimusValue {
    lifecycle: AnimusLifecycleState;
    completeBoot: () => void;
    setLifecycle: (s: AnimusLifecycleState) => void;
}

const AnimusCtx = createContext<AnimusValue | null>(null);

interface PersonaValue {
    activePersona: PersonaID | null;
    selectPersona: (p: PersonaID) => void;
    selectedMemoryID: MemoryID;
    setSelectedMemoryID: (id: MemoryID) => void;
    isShifterActive: boolean;
    setShifterActive: (active: boolean) => void;
}

const PersonaCtx = createContext<PersonaValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
    const [lifecycle, setLifecycleState] = useState<AnimusLifecycleState>('loading'),
        [activePersona, setActivePersona] = useState<PersonaID | null>(null),
        [selectedMemoryID, setSelectedMemoryID] = useState<MemoryID>('mem-1'),
        [isShifterActive, setShifterActive] = useState(false);

    const animus: AnimusValue = {
        lifecycle, setLifecycle: setLifecycleState,
        completeBoot: () => setLifecycleState('persona-selection'),
    };

    const persona: PersonaValue = {
        activePersona, selectPersona: (p) => {
            setActivePersona(p);
            setSelectedMemoryID('mem-1');
        },
        selectedMemoryID,
        setSelectedMemoryID,
        isShifterActive,
        setShifterActive,
    };

    return (
        <AnimusCtx.Provider value={animus}>
            <PersonaCtx.Provider value={persona}>
                {children}
            </PersonaCtx.Provider>
        </AnimusCtx.Provider>
    );
}

export function useAnimus(): AnimusValue {
    const ctx = useContext(AnimusCtx);
    if (!ctx) throw new Error('useAnimus must be inside AppProviders');
    return ctx;
}

export function usePersona(): PersonaValue {
    const ctx = useContext(PersonaCtx);
    if (!ctx) throw new Error('usePersona must be inside AppProviders');
    return ctx;
}