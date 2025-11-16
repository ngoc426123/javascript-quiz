import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark as theme } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code }) => {
  return (
    <div className="my-4 shadow-inner">
      <SyntaxHighlighter
        language="javascript"
        style={theme}
        showLineNumbers
        wrapLines
        lineNumberStyle={{ color: '#6b7280', fontSize: '0.875rem' }} // text-gray-500
        customStyle={{
          borderRadius: '0.375rem', // rounded-md
          padding: '1rem', // p-4
          margin: 0,
          backgroundColor: '#1f2937', // bg-gray-800
          whiteSpace: 'pre-wrap', // Ensure lines wrap
          wordBreak: 'break-word', // Break long words to prevent overflow
        }}
        codeTagProps={{
            className: 'font-mono text-sm'
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;