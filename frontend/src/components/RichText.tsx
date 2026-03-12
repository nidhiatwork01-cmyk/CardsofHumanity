import React from 'react'
import Link from 'next/link'
import type { RichTextNode } from '@/types'

interface RichTextProps {
  content: string | RichTextNode[] | undefined | null
  className?: string
}

function renderNode(node: RichTextNode, index: number): React.ReactNode {
  if (!node) return null

  // Leaf text node
  if (typeof node.text === 'string') {
    let content: React.ReactNode = node.text

    if (node.bold) {
      content = <strong key={index} className="font-bold">{content}</strong>
    }
    if (node.italic) {
      content = <em key={index} className="italic">{content}</em>
    }
    if (node.underline) {
      content = <u key={index} className="underline">{content}</u>
    }
    if (node.strikethrough) {
      content = <s key={index} className="line-through">{content}</s>
    }
    if (node.code) {
      content = (
        <code
          key={index}
          className="font-mono bg-white/10 text-white rounded px-1 py-0.5 text-sm"
        >
          {content}
        </code>
      )
    }
    return content
  }

  const children = node.children?.map((child, i) => renderNode(child, i))

  switch (node.type) {
    case 'h1':
      return (
        <h1
          key={index}
          className="font-cah font-black text-white uppercase tracking-tight text-4xl sm:text-5xl mt-8 mb-4 leading-none"
        >
          {children}
        </h1>
      )
    case 'h2':
      return (
        <h2
          key={index}
          className="font-cah font-black text-white uppercase tracking-tight text-3xl sm:text-4xl mt-6 mb-3 leading-none"
        >
          {children}
        </h2>
      )
    case 'h3':
      return (
        <h3
          key={index}
          className="font-cah font-black text-white uppercase tracking-tight text-2xl sm:text-3xl mt-5 mb-3 leading-none"
        >
          {children}
        </h3>
      )
    case 'h4':
      return (
        <h4
          key={index}
          className="font-cah font-bold text-white uppercase tracking-wide text-xl mt-4 mb-2"
        >
          {children}
        </h4>
      )
    case 'h5':
      return (
        <h5
          key={index}
          className="font-cah font-bold text-white uppercase tracking-wide text-lg mt-4 mb-2"
        >
          {children}
        </h5>
      )
    case 'h6':
      return (
        <h6
          key={index}
          className="font-cah font-bold text-white uppercase tracking-wide text-base mt-4 mb-2"
        >
          {children}
        </h6>
      )
    case 'ul':
      return (
        <ul
          key={index}
          className="list-disc list-inside text-white/80 space-y-1 my-4 ml-4"
        >
          {children}
        </ul>
      )
    case 'ol':
      return (
        <ol
          key={index}
          className="list-decimal list-inside text-white/80 space-y-1 my-4 ml-4"
        >
          {children}
        </ol>
      )
    case 'li':
      return (
        <li key={index} className="font-cah text-white/80">
          {children}
        </li>
      )
    case 'link':
      return (
        <Link
          key={index}
          href={node.fields?.url ?? node.url ?? '#'}
          target={node.fields?.newTab || node.newTab ? '_blank' : undefined}
          rel={node.fields?.newTab || node.newTab ? 'noopener noreferrer' : undefined}
          className="text-white underline underline-offset-2 hover:text-white/70 transition-colors"
        >
          {children}
        </Link>
      )
    case 'blockquote':
      return (
        <blockquote
          key={index}
          className="border-l-2 border-white pl-4 my-4 text-white/60 italic"
        >
          {children}
        </blockquote>
      )
    case 'code':
      return (
        <pre
          key={index}
          className="bg-white/10 rounded p-4 my-4 overflow-x-auto"
        >
          <code className="font-mono text-white/90 text-sm">{children}</code>
        </pre>
      )
    default:
      // Default to paragraph
      if (!node.type || node.type === 'paragraph' || node.type === 'p') {
        return (
          <p key={index} className="font-cah text-white/80 leading-relaxed my-3">
            {children}
          </p>
        )
      }
      // Unknown node — just render children
      return <React.Fragment key={index}>{children}</React.Fragment>
  }
}

export default function RichText({ content, className }: RichTextProps) {
  if (!content) return null

  // If content is a plain string, render it as a paragraph
  if (typeof content === 'string') {
    return (
      <div className={className}>
        <p className="font-cah text-white/80 leading-relaxed">{content}</p>
      </div>
    )
  }

  // Payload slate rich text array
  if (Array.isArray(content)) {
    return (
      <div className={className}>
        {content.map((node, index) => renderNode(node, index))}
      </div>
    )
  }

  return null
}
