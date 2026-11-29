import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { TerminalLine } from '../data/developers'

/** Copies text to the clipboard and says so, to sighted users and to screen readers. */
export function CopyButton({ text, what }: { text: string; what: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  const copy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    })
  }

  return (
    <>
      <button type="button" className="copy-btn" data-copied={copied} onClick={copy}>
        {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
        <span>
          {copied ? 'Copied' : 'Copy'}
          <span className="sr-only"> {what}</span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Copied to the clipboard' : ''}
      </span>
    </>
  )
}

/** The dark panel with a title bar that every terminal block shares. */
export function TerminalFrame({
  title,
  copyText,
  copyWhat,
  children,
  className = '',
}: {
  title: string
  copyText: string
  copyWhat: string
  children: ReactNode
  className?: string
}) {
  return (
    <figure className={`terminal ${className}`}>
      <figcaption className="terminal-bar">
        <span>{title}</span>
        <CopyButton text={copyText} what={copyWhat} />
      </figcaption>
      <pre className="terminal-body" tabIndex={0}>
        <code>{children}</code>
      </pre>
    </figure>
  )
}

export function Prompt() {
  return (
    <span className="select-none text-sun" aria-hidden="true">
      ${' '}
    </span>
  )
}

/** A terminal block of commands, with comments. The copy button copies the commands only. */
export function Terminal({ title, lines, copyWhat }: { title: string; lines: TerminalLine[]; copyWhat: string }) {
  const commands = lines
    .filter((line) => line.kind === 'command')
    .map((line) => line.text)
    .join('\n')
  return (
    <TerminalFrame title={title} copyText={commands} copyWhat={copyWhat}>
      {lines.map((line, index) => (
        <span key={index} className={line.kind === 'comment' && index > 0 ? 'mt-3 block' : 'block'}>
          {line.kind === 'command' && <Prompt />}
          <span className={line.kind === 'command' ? '' : line.kind === 'comment' ? 'text-ink-3' : 'text-ink-2'}>
            {line.text}
          </span>
        </span>
      ))}
    </TerminalFrame>
  )
}
