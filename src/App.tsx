import { lazy, Suspense } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { loadDoc } from './docContent'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { RouterProvider, useRouter } from './router'
import { matchRoute } from './routes'
import { SceneStage } from './scene/SceneStage'

// The documentation pages are loaded when one is first opened, so that the
// home page does not carry them.
const DocsIndex = lazy(() => import('./pages/docs').then((module) => ({ default: module.DocsIndex })))
const DocPage = lazy(() => import('./pages/docs').then((module) => ({ default: module.DocPage })))

function Page() {
  const { location } = useRouter()
  const route = matchRoute(location.path)
  switch (route.kind) {
    case 'home':
      return <Home />
    case 'docs':
      return <DocsIndex />
    case 'doc':
      // The page's text is fetched at once, alongside the code that shows it.
      void loadDoc(route.doc.slug).catch(() => undefined)
      return <DocPage key={route.doc.slug} doc={route.doc} />
    case 'not-found':
      return <NotFound />
  }
}

// The stage behind the pages: the home page's scene follows the reader
// down the page; every other page has the calm one.
function Stage() {
  const { location } = useRouter()
  return <SceneStage mode={matchRoute(location.path).kind === 'home' ? 'home' : 'calm'} />
}

export function App() {
  return (
    <RouterProvider>
      <Stage />
      <a
        href="#main"
        className="btn btn-primary fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Page />
        </Suspense>
      </main>
      <Footer />
    </RouterProvider>
  )
}
