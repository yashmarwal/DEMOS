import { useCallback, useEffect, useState } from "react";

/** Small seeded random, so sample data looks the same on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

export const FIRST = ["Aarav", "Ananya", "Rohan", "Isha", "Kunal", "Meera", "Vikram", "Sneha", "Arjun", "Pooja", "Nikhil", "Divya", "Rahul", "Kavya", "Siddharth", "Tanvi", "Aditya", "Riya", "Manish", "Neha", "Karan", "Shreya", "Yash", "Aditi", "Varun", "Nisha", "Harsh", "Priyanka", "Gaurav", "Simran"];
export const LAST = ["Sharma", "Verma", "Gupta", "Mehta", "Iyer", "Reddy", "Kapoor", "Malhotra", "Singh", "Jain", "Nair", "Bansal", "Chopra", "Joshi", "Arora", "Saxena", "Kulkarni", "Bhatia", "Rao", "Khanna"];

export const DAY = 864e5;
export const today0 = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const fmtDay = (t: number | string) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const fmtTime = (t: number | string) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

/**
 * State kept in localStorage, shared between tabs of the same browser. Used by the system
 * demos so a refresh keeps what the visitor did, and two tabs (kitchen and table) stay in sync.
 */
export function useStored<T>(key: string, seed: () => T): [T, (fn: (prev: T) => T) => void, () => void] {
  const read = useCallback((): T => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      /* fall through */
    }
    return seed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const [v, setV] = useState<T>(read);
  useEffect(() => {
    const h = (e: StorageEvent) => {
      if (e.key === key) setV(read());
    };
    const local = (e: Event) => {
      if ((e as CustomEvent).detail === key) setV(read());
    };
    window.addEventListener("storage", h);
    window.addEventListener("pl-stored", local);
    return () => {
      window.removeEventListener("storage", h);
      window.removeEventListener("pl-stored", local);
    };
  }, [key, read]);
  const update = useCallback(
    (fn: (prev: T) => T) => {
      setV((prev) => {
        const next = fn(prev);
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    [key],
  );
  const reset = useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    setV(seed());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [v, update, reset];
}
