import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Anilha olímpica 3D (geometria procedural — nenhum modelo externo para baixar).
 * Corpo em metal escuro, faixa vermelha pintada, cubo cromado e gravação circular "PROFIRE".
 * Iluminação de estúdio via Lightformers (ambiente gerado localmente), sombra de contato.
 */
export interface PlateControls {
  /** progresso de rolagem da seção (0–1) */
  progress: number
  /** ponteiro normalizado (-1–1) */
  px: number
  py: number
  /** giro acumulado pelo arraste */
  drag: number
  dragVel: number
  compact: boolean
}

function bodyProfile() {
  const p: [number, number][] = [
    [0.2, 0.17],
    [0.31, 0.17],
    [0.35, 0.112],
    [1.2, 0.112],
    [1.25, 0.165],
    [1.41, 0.165],
    [1.46, 0.12],
    [1.46, -0.12],
    [1.41, -0.165],
    [1.25, -0.165],
    [1.2, -0.112],
    [0.35, -0.112],
    [0.31, -0.17],
    [0.2, -0.17],
    [0.2, 0.17],
  ]
  return p.map(([x, y]) => new THREE.Vector2(x, y))
}

function hubProfile() {
  const p: [number, number][] = [
    [0.125, 0.23],
    [0.2, 0.23],
    [0.215, 0.2],
    [0.215, -0.2],
    [0.2, -0.23],
    [0.125, -0.23],
    [0.125, 0.23],
  ]
  return p.map(([x, y]) => new THREE.Vector2(x, y))
}

function useEngravingTexture() {
  const tex = useMemo(() => {
    const size = 1024
    const c = document.createElement('canvas')
    c.width = c.height = size
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])

  useEffect(() => {
    let cancelled = false
    const draw = () => {
      if (cancelled) return
      const c = tex.image as HTMLCanvasElement
      const g = c.getContext('2d')!
      const s = c.width
      g.clearRect(0, 0, s, s)
      g.translate(s / 2, s / 2)
      const text = 'PROFIRE  •  20 KG  •  ACENDA SUA MELHOR VERSÃO  •  '
      const radius = s * 0.355
      g.font = `700 ${s * 0.05}px "Barlow Condensed", "Arial Narrow", sans-serif`
      g.fillStyle = 'rgba(235,235,235,0.92)'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const step = (Math.PI * 2) / text.length
      for (let i = 0; i < text.length; i++) {
        g.save()
        g.rotate(i * step)
        g.translate(0, -radius)
        g.fillText(text[i], 0, 0)
        g.restore()
      }
      // filete interno
      g.strokeStyle = 'rgba(255,255,255,0.25)'
      g.lineWidth = 2
      g.beginPath()
      g.arc(0, 0, radius - s * 0.05, 0, Math.PI * 2)
      g.stroke()
      g.setTransform(1, 0, 0, 1, 0, 0)
      tex.needsUpdate = true
    }
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    if (fonts?.load) fonts.load('700 48px "Barlow Condensed"').then(draw, draw)
    else draw()
    return () => {
      cancelled = true
    }
  }, [tex])

  return tex
}

function Plate({ controls }: { controls: MutableRefObject<PlateControls> }) {
  const group = useRef<THREE.Group>(null)
  const spin = useRef(0)
  const tilt = useRef({ x: 0, y: 0 })
  const engraving = useEngravingTexture()
  const body = useMemo(() => new THREE.LatheGeometry(bodyProfile(), 160), [])
  const hub = useMemo(() => new THREE.LatheGeometry(hubProfile(), 96), [])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const c = controls.current
    const d = Math.min(dt, 0.05)
    // giro contínuo + inércia do arraste
    c.dragVel *= Math.pow(0.04, d)
    spin.current += d * 0.32 + c.dragVel * d
    tilt.current.x += (c.py * 0.32 - tilt.current.x) * Math.min(1, d * 4)
    tilt.current.y += (c.px * 0.45 - tilt.current.y) * Math.min(1, d * 4)

    // narrativa de rolagem: direita → esquerda → centro
    const p = c.progress
    const span = c.compact ? 0 : 1.55
    let x: number
    if (p < 0.38) x = span
    else if (p < 0.5) x = THREE.MathUtils.lerp(span, -span, (p - 0.38) / 0.12)
    else if (p < 0.7) x = -span
    else if (p < 0.82) x = THREE.MathUtils.lerp(-span, 0, (p - 0.7) / 0.12)
    else x = 0
    const y = c.compact ? 0.55 : 0
    g.position.x += (x - g.position.x) * Math.min(1, d * 5)
    g.position.y += (y - g.position.y) * Math.min(1, d * 5)
    const s = (c.compact ? 0.82 : 1) * (p > 0.82 ? 1.12 : 1)
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * Math.min(1, d * 4))

    g.rotation.set(Math.PI / 2 + tilt.current.x + Math.sin(p * Math.PI) * 0.25, 0, 0)
    g.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), spin.current + p * Math.PI * 2 + tilt.current.y)
  })

  return (
    <group ref={group}>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial color="#1a1a1c" metalness={0.92} roughness={0.36} clearcoat={0.55} clearcoatRoughness={0.3} />
      </mesh>
      {/* faixa vermelha pintada (dois lados) */}
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, side * 0.1135, 0]} rotation={[side * -Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.02, 1.15, 160]} />
          <meshStandardMaterial color="#e52222" metalness={0.35} roughness={0.32} emissive="#7a0c0c" emissiveIntensity={0.35} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* gravação circular */}
      {[1, -1].map((side) => (
        <mesh key={`e${side}`} position={[0, side * 0.1145, 0]} rotation={[side * -Math.PI / 2, 0, side === -1 ? Math.PI : 0]}>
          <planeGeometry args={[2.4, 2.4]} />
          <meshStandardMaterial map={engraving} transparent depthWrite={false} metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <mesh geometry={hub}>
        <meshPhysicalMaterial color="#e8e8e8" metalness={1} roughness={0.1} clearcoat={1} />
      </mesh>
    </group>
  )
}

function CursorLight({ controls }: { controls: MutableRefObject<PlateControls> }) {
  const light = useRef<THREE.PointLight>(null)
  useFrame(() => {
    if (!light.current) return
    const c = controls.current
    light.current.position.x += (c.px * 4 - light.current.position.x) * 0.08
    light.current.position.y += (-c.py * 3 + 1 - light.current.position.y) * 0.08
  })
  return <pointLight ref={light} position={[3, 1, 3]} intensity={18} distance={12} color="#ff591f" />
}

function Rig() {
  const { camera, size } = useThree()
  useEffect(() => {
    const narrow = size.width < 700
    camera.position.set(0, narrow ? 0.4 : 0.2, narrow ? 8.2 : 6.8)
    camera.lookAt(0, narrow ? 0.3 : 0, 0)
  }, [camera, size.width])
  return null
}

export default function PlateScene({ controls, active }: { controls: MutableRefObject<PlateControls>; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: [0, 0.2, 6.8] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden
    >
      <Rig />
      <ambientLight intensity={0.15} />
      <spotLight position={[2, 6, 4]} angle={0.4} penumbra={0.8} intensity={60} color="#ffffff" />
      <CursorLight controls={controls} />
      <Plate controls={controls} />
      <ContactShadows position={[0, -1.75, 0]} opacity={0.65} scale={9} blur={2.6} far={4} resolution={384} color="#000000" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -2]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 1]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={6} color="#e52222" position={[5, 0.5, 0]} scale={[2, 5, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={2.5} color="#ff591f" position={[0, -2, 4]} scale={2.5} />
      </Environment>
    </Canvas>
  )
}
