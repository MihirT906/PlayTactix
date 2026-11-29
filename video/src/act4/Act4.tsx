// Act 4: Close. Out of the split screen's navy, the Tapp'd logo plays the website's intro (the player runs out of the
// word to meet a ball bouncing in), then the headline, who it's for, and the call to action. Ends on black.
import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { progress } from '../anim'
import { AnimatedLogo, LOGO_INTRO_LEN } from '../brand/AnimatedLogo'
import { C, SANS } from '../act3/Pitch'
import { DISPLAY } from '../fonts'

const LOGO_AT = 8
const SETTLED = LOGO_AT + LOGO_INTRO_LEN
const HEADLINE = [SETTLED + 2, SETTLED + 18] as const
const SUB = [SETTLED + 14, SETTLED + 28] as const
const CTA = [SETTLED + 26, SETTLED + 40] as const
export const ACT4_DURATION = SETTLED + 120
const FADE_OUT = [ACT4_DURATION - 15, ACT4_DURATION] as const

export const Act4 = () => {
  const f = useCurrentFrame()
  const logoIn = progress(f, 0, 8)
  const headline = progress(f, ...HEADLINE)
  const sub = progress(f, ...SUB)
  const cta = progress(f, ...CTA)
  const dark = progress(f, ...FADE_OUT)

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #233d4d 0%, #0e171e 75%)' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute' }}>
        <g opacity={logoIn}>
          <AnimatedLogo f={f - LOGO_AT} size={190} baseline={500} />
        </g>
        <g opacity={headline} transform={`translate(0 ${(1 - headline) * 18})`}>
          <text x={960} y={690} fontFamily={DISPLAY} fontSize={92} fontWeight={800} textAnchor="middle" letterSpacing={0.5}>
            <tspan fill="#fff">You saw it. </tspan>
            <tspan fill={C.accent}>Now show it.</tspan>
          </text>
        </g>
        <text x={960} y={750} opacity={sub} fontFamily={SANS} fontSize={32} fontWeight={600} fill="#c7d3db" textAnchor="middle">
          For coaches, analysts and fans.
        </text>
        <g opacity={cta} transform={`translate(960 870) scale(${0.9 + 0.1 * cta})`}>
          <rect x={-200} y={-38} width={400} height={76} rx={38} fill={C.accent} />
          <text x={-14} y={11} fontFamily={SANS} fontSize={31} fontWeight={700} fill="#fff" textAnchor="middle">
            Build your first clip
          </text>
          <path d="M150 0 h26 M164 -11 L176 0 L164 11" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </svg>

      {dark > 0 && <AbsoluteFill style={{ backgroundColor: '#000', opacity: dark }} />}
    </AbsoluteFill>
  )
}
