import dynamic from 'next/dynamic'

// LandingClient uses WebGL and browser APIs — never SSR
const LandingClient = dynamic(() => import('./LandingClient'), { ssr: false })

export default function LandingPage() {
  return <LandingClient />
}
