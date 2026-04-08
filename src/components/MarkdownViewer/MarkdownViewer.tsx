import { renderMarkdown } from '@/utils/markdown'

interface Props {
  content: string
}

export function MarkdownViewer({ content }: Props) {
  const html = renderMarkdown(content)
  return <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
}
