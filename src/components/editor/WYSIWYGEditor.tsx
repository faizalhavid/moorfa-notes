import { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { markdownToHtml } from '../../lib/markdownToHtml';

const lowlight = createLowlight(common);

interface WYSIWYGEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  editable?: boolean;
  onEditorReady?: (editor: any) => void;
}

export function WYSIWYGEditor({
  content,
  onChange,
  placeholder = 'Start writing...',
  editable = true,
  onEditorReady,
}: WYSIWYGEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
      }),
      Image.configure({
        allowBase64: true,
      }),
      Placeholder.configure({
        placeholder,
        emptyEditorClass: 'is-editor-empty',
      }),
    ],
    content: markdownToHtml(content) || '<p></p>',
    editable,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
    },
  });

  // Update editor content when prop changes (convert markdown to HTML)
  useEffect(() => {
    if (editor && content) {
      const htmlContent = markdownToHtml(content);
      if (editor.getHTML() !== htmlContent) {
        console.log('[WYSIWYGEditor] Updating content:', {
          markdownLength: content.length,
          htmlLength: htmlContent.length,
          markdownPreview: content.slice(0, 50),
          htmlPreview: htmlContent.slice(0, 100),
        });
        editor.commands.setContent(htmlContent);
      }
    }
    // Call onEditorReady when editor is ready
    if (editor && onEditorReady) {
      onEditorReady(editor);
    }
  }, [content, editor, onEditorReady]);

  if (!editor) {
    return <div style={{ padding: '20px', color: '#8B8B99' }}>Loading editor...</div>;
  }

  return (
    <div className="wysiwyg-editor w-full h-full overflow-hidden">
      <EditorContent
        editor={editor}
        className="w-full h-full flex-1 overflow-y-auto"
      />
      <style>{`
        .wysiwyg-editor .ProseMirror {
          outline: none;
          padding: 20px;
          font-family: 'Playfair Display', serif;
          font-size: 14px;
          line-height: 1.8;
          color: #C8C4BF;
          caret-color: #E8A949;
          height: 100%;
          overflow-y: auto;
        }

        .wysiwyg-editor .ProseMirror.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #4A4A55;
          pointer-events: none;
          height: 0;
        }

        .wysiwyg-editor .ProseMirror p {
          margin-bottom: 1em;
        }

        .wysiwyg-editor .ProseMirror h1 {
          font-size: 2em;
          font-weight: bold;
          margin: 1em 0 0.5em 0;
          font-family: 'Playfair Display', serif;
          color: #F0EDE8;
        }

        .wysiwyg-editor .ProseMirror h2 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.8em 0 0.4em 0;
          font-family: 'Playfair Display', serif;
          color: #F0EDE8;
        }

        .wysiwyg-editor .ProseMirror h3 {
          font-size: 1.25em;
          font-weight: bold;
          margin: 0.6em 0 0.3em 0;
          font-family: 'Playfair Display', serif;
          color: #F0EDE8;
        }

        .wysiwyg-editor .ProseMirror strong {
          font-weight: bold;
          color: #E8A949;
        }

        .wysiwyg-editor .ProseMirror em {
          font-style: italic;
          color: #C8C4BF;
        }

        .wysiwyg-editor .ProseMirror code {
          background-color: rgba(232, 169, 73, 0.08);
          color: #E8A949;
          padding: 0.2em 0.4em;
          border-radius: 3px;
          font-family: 'JetBrains Mono', monospace;
        }

        .wysiwyg-editor .ProseMirror pre {
          background-color: #1F1F24;
          border: 1px solid #2A2A2F;
          border-radius: 6px;
          padding: 12px;
          margin: 1em 0;
          overflow-x: auto;
        }

        .wysiwyg-editor .ProseMirror pre code {
          background-color: transparent;
          color: #C8C4BF;
          padding: 0;
          border-radius: 0;
        }

        .wysiwyg-editor .ProseMirror ul {
          list-style-type: disc;
          padding-left: 2em;
          margin: 0.5em 0;
        }

        .wysiwyg-editor .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 2em;
          margin: 0.5em 0;
        }

        .wysiwyg-editor .ProseMirror li {
          margin-bottom: 0.25em;
        }

        .wysiwyg-editor .ProseMirror blockquote {
          border-left: 4px solid #E8A949;
          padding-left: 1em;
          margin: 0.5em 0;
          color: #8B8B99;
          font-style: italic;
        }

        .wysiwyg-editor .ProseMirror a {
          color: #E8A949;
          text-decoration: underline;
          cursor: pointer;
        }

        .wysiwyg-editor .ProseMirror a:hover {
          color: #F0EDE8;
        }

        .wysiwyg-editor .ProseMirror img {
          max-width: 100%;
          height: auto;
          border-radius: 6px;
          margin: 1em 0;
        }

        .wysiwyg-editor .ProseMirror hr {
          border: none;
          border-top: 1px solid #2A2A2F;
          margin: 2em 0;
        }

        .wysiwyg-editor .ProseMirror.is-editor-empty p.is-empty::before {
          color: #6B6B77;
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
