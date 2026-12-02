/**
 * IMC — Índice de Massa Corporal (classificação da OMS para adultos).
 * É um indicador populacional de triagem: não diagnostica, não mede gordura corporal
 * e não define "peso ideal". A interface sempre exibe as limitações.
 */
export interface BmiResult {
  value: number
  band: 'abaixo' | 'adequado' | 'sobrepeso' | 'obesidade'
  label: string
  /** posição 0–1 na régua visual (IMC 15 → 0, IMC 40 → 1) */
  position: number
}

export function calcBmi(heightCm: number, weightKg: number): BmiResult | null {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg)) return null
  if (heightCm < 100 || heightCm > 250 || weightKg < 30 || weightKg > 350) return null
  const m = heightCm / 100
  const value = Math.round((weightKg / (m * m)) * 10) / 10
  let band: BmiResult['band']
  let label: string
  if (value < 18.5) [band, label] = ['abaixo', 'Abaixo da faixa de referência']
  else if (value < 25) [band, label] = ['adequado', 'Dentro da faixa de referência']
  else if (value < 30) [band, label] = ['sobrepeso', 'Acima da faixa de referência (sobrepeso)']
  else [band, label] = ['obesidade', 'Acima da faixa de referência (obesidade)']
  const position = Math.min(1, Math.max(0, (value - 15) / 25))
  return { value, band, label, position }
}

export const bmiLimitations = [
  'Não diferencia massa muscular de gordura — pessoas musculosas podem aparecer acima da faixa.',
  'Não considera idade, sexo, distribuição de gordura ou condição de saúde.',
  'Não se aplica da mesma forma a menores de 18 anos, gestantes e idosos.',
  'Serve como ponto de partida para conversa com um profissional, não como diagnóstico.',
]
