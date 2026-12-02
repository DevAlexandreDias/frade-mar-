import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Persistência local da DEMONSTRAÇÃO (localStorage).
 * Em produção, estes dados vivem no backend (FastAPI + PostgreSQL); veja src/services/api.
 * Nada sensível é salvo aqui (sem senhas, tokens ou dados de pagamento).
 */
const PREFIX = 'profire:v2:' // v2: nova estrutura de mídia (limpa dados antigos da demo)
const EVENT = 'profire:storage'

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
  } catch {
    /* modo privado ou cota cheia: a demo segue em memória */
  }
}

export function removeKey(key: string) {
  try {
    localStorage.removeItem(PREFIX + key)
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
  } catch {
    /* ignore */
  }
}

export function clearDemoData() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
    window.dispatchEvent(new CustomEvent(EVENT, { detail: '*' }))
  } catch {
    /* ignore */
  }
}

/** Estado sincronizado entre componentes e abas. */
export function usePersistentState<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() =>
    readJSON<T>(key, typeof initial === 'function' ? (initial as () => T)() : initial),
  )

  useEffect(() => {
    const sync = (e: Event) => {
      const k = e instanceof StorageEvent ? e.key?.replace(PREFIX, '') : (e as CustomEvent).detail
      if (k === key || k === '*') {
        setValue(readJSON<T>(key, typeof initial === 'function' ? (initial as () => T)() : initial))
      }
    }
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const ref = useRef(value)
  ref.current = value

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v = typeof next === 'function' ? (next as (p: T) => T)(ref.current) : next
      ref.current = v
      setValue(v)
      writeJSON(key, v)
    },
    [key],
  )

  return [value, update] as const
}
