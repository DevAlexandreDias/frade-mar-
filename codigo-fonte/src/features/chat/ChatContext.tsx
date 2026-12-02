import { createContext, useContext, useState, type ReactNode } from 'react'

interface ChatState {
  open: boolean
  setOpen: (v: boolean) => void
  /** abre o assistente já enviando uma pergunta */
  ask: (q: string) => void
  pending: string | null
  consumePending: () => string | null
}

const Ctx = createContext<ChatState | null>(null)

export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<string | null>(null)
  return (
    <Ctx.Provider
      value={{
        open,
        setOpen,
        pending,
        ask: (q) => {
          setPending(q)
          setOpen(true)
        },
        consumePending: () => {
          const p = pending
          setPending(null)
          return p
        },
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useChat() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useChat fora do ChatProvider')
  return c
}
