import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RotateCcw, TriangleAlert } from 'lucide-react'
import { buttonClasses } from './ui/button-classes'

type ErrorBoundaryState = {
  error: Error | null
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error', error, info.componentStack)
  }

  render() {
    if (!this.state.error) {
      return this.props.children
    }

    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col justify-center px-5 py-20">
        <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.04] p-8">
          <TriangleAlert className="size-7 text-rose-300" aria-hidden="true" />
          <h1 className="mt-4 text-2xl">Something broke in the interface</h1>
          <p className="mt-2 text-sm leading-relaxed text-mist-400">
            The chain state is unaffected. Reload the page to read it again; if this keeps happening, check the browser
            console for details.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={buttonClasses('secondary', 'md', 'mt-6')}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reload
          </button>
        </div>
      </div>
    )
  }
}
