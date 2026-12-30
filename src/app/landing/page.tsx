import dynamic from 'next/dynamic'

// LandingClient uses WebGL and browser APIs (innerHeight, devicePixelRatio).
// ssr: false prevents Next.js from attempting server-side rendering.
const LandingClient = dynamic(() => import('./LandingClient'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: '100vh',
        background: '#050D1A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#00D4FF',
          boxShadow: '0 0 12px #00D4FF',
          display: 'inline-block',
          animation: 'pulse 1.5s ease-in-out infinite',
        }}
      />
    </div>
  ),
})

export default function LandingPage() {
  return <LandingClient />
}
