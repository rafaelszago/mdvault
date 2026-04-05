interface Props { content: string; filePath: string }

export function Editor({ content, filePath }: Props) {
  return (
    <div className="p-4">
      <p className="text-sm text-[var(--text-secondary)]">Editor placeholder for {filePath}</p>
      <pre className="mt-2 text-sm font-mono whitespace-pre-wrap">{content}</pre>
    </div>
  )
}
