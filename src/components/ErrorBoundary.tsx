'use client'

import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { useTranslate } from '@/context/I18nContext'

interface Props {
  children: ReactNode
  fallbackTitle?: string
}

interface State {
  hasError: boolean
  error: Error | null
}

type Copy = ReturnType<typeof useTranslate>

class ErrorBoundaryInner extends Component<Props & { t: Copy }, State> {
  constructor(props: Props & { t: Copy }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    const { t } = this.props
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[400px] items-center justify-center bg-[var(--color-paper-2)] p-6">
          <div
            role="alert"
            className="card w-full max-w-lg space-y-4 border-[var(--color-error)] bg-[var(--color-paper)] p-6 text-center"
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-error)]/30 bg-[var(--color-error-wash)] text-[var(--color-error)]">
              <AlertTriangle size={22} strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[length:var(--text-lg)] font-semibold tracking-[var(--tracking-display)] text-[var(--color-ink)] rtl:tracking-normal">
                {this.props.fallbackTitle || t('somethingWentWrong')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-2)]">
                {this.state.error?.message || t('unexpectedViewError')}
              </p>
            </div>
            <div className="flex flex-col justify-center gap-2 pt-2 sm:flex-row">
              <button type="button" onClick={() => window.location.reload()} className="btn-primary gap-2">
                <RefreshCw size={14} strokeWidth={1.8} />
                {t('reloadPage')}
              </button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function ErrorBoundary(props: Props) {
  const t = useTranslate()
  return <ErrorBoundaryInner {...props} t={t} />
}