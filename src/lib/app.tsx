import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CardSeed } from '@/data/cognates';
import { TOTAL_UNITS } from './pace';
import type { Attempt, Exam, Skill } from './nclc';
import { supabase } from './supabase';

export interface Profile {
  user_id: string;
  display_name: string | null;
  exam: Exam;
  start_date: string;
  target_date: string;
  english_clb: number[];
  has_spouse: boolean;
}
export interface Progress {
  unit: number;
  status: 'started' | 'completed' | 'skipped';
  best_score: number | null;
  attempts: number;
  weak: string | null;
}

interface Ctx {
  session: Session | null;
  loading: boolean;
  dbError: string | null;
  profile: Profile | null;
  progress: Progress[];
  attempts: Attempt[];
  dueCount: number;
  cardCount: number;
  currentUnit: number;
  unitsDone: number;
  reload: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  saveAttempt: (skill: Skill, exam: string, label: string, nclc: number, detail?: unknown) => Promise<void>;
  addCards: (seeds: CardSeed[]) => Promise<number>;
}

const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [dueCount, setDueCount] = useState(0);
  const [cardCount, setCardCount] = useState(0);

  const uid = session?.user.id;

  const reload = useCallback(async () => {
    if (!uid) return;
    try {
      let { data: prof, error } = await supabase.from('fpr_profiles').select('*').eq('user_id', uid).maybeSingle();
      if (error) throw error;
      if (!prof) {
        const name = (session?.user.user_metadata?.name as string | undefined) ?? null;
        const ins = await supabase.from('fpr_profiles').insert({ user_id: uid, display_name: name }).select('*').single();
        if (ins.error) throw ins.error;
        prof = ins.data;
      }
      const [pr, at, due, all] = await Promise.all([
        supabase.from('fpr_unit_progress').select('unit,status,best_score,attempts,weak').eq('user_id', uid),
        supabase.from('fpr_attempts').select('skill,nclc,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(80),
        supabase.from('fpr_cards').select('id', { count: 'exact', head: true }).eq('user_id', uid).lte('due_at', new Date().toISOString()),
        supabase.from('fpr_cards').select('id', { count: 'exact', head: true }).eq('user_id', uid),
      ]);
      const err = pr.error ?? at.error ?? due.error ?? all.error;
      if (err) throw err;
      setProfile(prof as Profile);
      setProgress((pr.data ?? []) as Progress[]);
      setAttempts((at.data ?? []) as Attempt[]);
      setDueCount(due.count ?? 0);
      setCardCount(all.count ?? 0);
      setDbError(null);
    } catch (e) {
      setDbError((e as { message?: string }).message ?? 'Could not reach the database.');
    }
  }, [uid, session]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (!s) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (uid) reload().finally(() => setLoading(false));
  }, [uid, reload]);

  const value = useMemo<Ctx>(() => {
    const done = new Set(progress.filter((p) => p.status !== 'started').map((p) => p.unit));
    let currentUnit = 1;
    while (currentUnit <= TOTAL_UNITS && done.has(currentUnit)) currentUnit++;
    return {
      session, loading, dbError, profile, progress, attempts, dueCount, cardCount,
      currentUnit: Math.min(currentUnit, TOTAL_UNITS),
      unitsDone: done.size,
      reload,
      updateProfile: async (patch) => {
        if (!uid) return;
        setProfile((p) => (p ? { ...p, ...patch } : p));
        await supabase.from('fpr_profiles').update(patch).eq('user_id', uid);
      },
      saveAttempt: async (skill, exam, label, nclc, detail) => {
        if (!uid) return;
        await supabase.from('fpr_attempts').insert({ user_id: uid, skill, exam, label, nclc, detail: detail ?? null });
        await reload();
      },
      addCards: async (seeds) => {
        if (!uid || !seeds.length) return 0;
        const rows = seeds.map((s) => ({
          user_id: uid, key: s.key, front: s.front, en: s.en, bn: s.bn, ipa: s.ipa, bn_phon: s.bnPhon,
          emoji: s.emoji, ex_fr: s.exFr ?? null, ex_en: s.exEn ?? null, tag: s.tag, unit: s.unit,
        }));
        const { data, error } = await supabase.from('fpr_cards').upsert(rows, { onConflict: 'user_id,key', ignoreDuplicates: true }).select('id');
        if (error) throw error;
        await reload();
        return data?.length ?? 0;
      },
    };
  }, [session, loading, dbError, profile, progress, attempts, dueCount, cardCount, reload, uid]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
