import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { EditorState } from '@codemirror/state'
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  keymap,
  lineNumbers,
} from '@codemirror/view'
import { useCallback, useEffect, useRef } from 'react'
import { useFileStore } from '@/stores/fileStore'

interface Props {
  content: string
  filePath: string
}

export function Editor({ content, filePath }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const saveFile = useFileStore((s) => s.saveFile)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const onUpdate = useCallback(
    (newContent: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        saveFile(filePath, newContent)
      }, 500)
    },
    [filePath, saveFile],
  )

  useEffect(() => {
    if (!containerRef.current) return

    const theme = EditorView.theme({
      '&': { height: '100%', fontSize: '14px', fontFamily: '"JetBrains Mono", monospace' },
      '.cm-content': { padding: '1rem 2rem', maxWidth: '780px', margin: '0 auto' },
      '.cm-gutters': {
        background: 'var(--sidebar-bg)',
        border: 'none',
        color: 'var(--text-secondary)',
      },
      '.cm-activeLine': { backgroundColor: 'var(--sidebar-bg)' },
      '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--accent)' },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
        backgroundColor: 'rgba(196, 101, 74, 0.2)',
      },
    })

    const state = EditorState.create({
      doc: content,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        theme,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onUpdate(update.state.doc.toString())
        }),
      ],
    })

    const view = new EditorView({ state, parent: containerRef.current })
    viewRef.current = view

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      view.destroy()
    }
  }, [onUpdate, content]) // Re-create editor when file changes

  return <div ref={containerRef} className="h-full overflow-y-auto" />
}
