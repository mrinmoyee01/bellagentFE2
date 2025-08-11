import React, { useState, useRef, useEffect } from 'react';
import { 
    Bold, 
    Italic, 
    Underline, 
    List, 
    ListOrdered, 
    AlignLeft, 
    AlignCenter, 
    AlignRight,
    Link,
    Image,
    Undo,
    Redo
} from 'lucide-react';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    minHeight?: number;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ 
    value, 
    onChange, 
    placeholder = "Start writing...",
    minHeight = 300
}) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        if (editorRef.current && !isInitialized) {
            editorRef.current.innerHTML = value || '';
            setIsInitialized(true);
        }
    }, [value, isInitialized]);

    const executeCommand = (command: string, value?: string) => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const handleInput = () => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const insertLink = () => {
        const url = prompt('Enter URL:');
        if (url) {
            executeCommand('createLink', url);
        }
    };

    const insertImage = () => {
        const url = prompt('Enter image URL:');
        if (url) {
            executeCommand('insertImage', url);
        }
    };

    const formatHeading = (level: number) => {
        executeCommand('formatBlock', `h${level}`);
    };

    const toolbarButtons = [
        { icon: <Bold size={16} />, command: 'bold', tooltip: 'Bold' },
        { icon: <Italic size={16} />, command: 'italic', tooltip: 'Italic' },
        { icon: <Underline size={16} />, command: 'underline', tooltip: 'Underline' },
        { divider: true },
        { icon: <AlignLeft size={16} />, command: 'justifyLeft', tooltip: 'Align Left' },
        { icon: <AlignCenter size={16} />, command: 'justifyCenter', tooltip: 'Align Center' },
        { icon: <AlignRight size={16} />, command: 'justifyRight', tooltip: 'Align Right' },
        { divider: true },
        { icon: <List size={16} />, command: 'insertUnorderedList', tooltip: 'Bullet List' },
        { icon: <ListOrdered size={16} />, command: 'insertOrderedList', tooltip: 'Numbered List' },
        { divider: true },
        { icon: <Link size={16} />, action: insertLink, tooltip: 'Insert Link' },
        { icon: <Image size={16} />, action: insertImage, tooltip: 'Insert Image' },
        { divider: true },
        { icon: <Undo size={16} />, command: 'undo', tooltip: 'Undo' },
        { icon: <Redo size={16} />, command: 'redo', tooltip: 'Redo' }
    ];

    return (
        <div className="border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800">
            {/* Toolbar */}
            <div className="min-h-[48px] bg-gray-100 dark:bg-gray-700 border-b border-gray-300 dark:border-gray-600 px-4 py-2 flex items-center gap-2 flex-wrap">
                {/* Heading Dropdown */}
                <select 
                    onChange={(e) => formatHeading(parseInt(e.target.value))}
                    className="mr-2 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    defaultValue=""
                >
                    <option value="">Normal</option>
                    <option value="1">Heading 1</option>
                    <option value="2">Heading 2</option>
                    <option value="3">Heading 3</option>
                    <option value="4">Heading 4</option>
                </select>

                {toolbarButtons.map((button, index) => {
                    if (button.divider) {
                        return <div key={index} className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2"></div>;
                    }
                    
                    return (
                        <button
                            key={index}
                            onClick={button.action ? button.action : () => executeCommand(button.command!)}
                            title={button.tooltip}
                            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-gray-700 dark:text-gray-300"
                        >
                            {button.icon}
                        </button>
                    );
                })}
            </div>

            {/* Editor */}
            <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                suppressContentEditableWarning={true}
                className="rich-text-editor"
                style={{
                    minHeight: `${minHeight}px`,
                    padding: '16px',
                    outline: 'none',
                    lineHeight: 1.6,
                    fontSize: '16px',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--background)'
                }}
            />
            
            <style>{`
                .rich-text-editor:empty::before {
                    content: "${placeholder}";
                    color: #aaa;
                    font-style: italic;
                }
                .rich-text-editor h1 {
                    font-size: 2em;
                    font-weight: bold;
                    margin: 0.67em 0;
                }
                .rich-text-editor h2 {
                    font-size: 1.5em;
                    font-weight: bold;
                    margin: 0.75em 0;
                }
                .rich-text-editor h3 {
                    font-size: 1.17em;
                    font-weight: bold;
                    margin: 0.83em 0;
                }
                .rich-text-editor h4 {
                    font-size: 1em;
                    font-weight: bold;
                    margin: 1.12em 0;
                }
                .rich-text-editor p {
                    margin: 1em 0;
                }
                .rich-text-editor ul,
                .rich-text-editor ol {
                    margin: 1em 0;
                    padding-left: 40px;
                }
                .rich-text-editor li {
                    margin: 0.5em 0;
                }
                .rich-text-editor a {
                    color: #1976d2;
                    text-decoration: underline;
                }
                .rich-text-editor img {
                    max-width: 100%;
                    height: auto;
                    display: block;
                    margin: 1em 0;
                }
                .rich-text-editor blockquote {
                    border-left: 4px solid #ccc;
                    margin: 1em 0;
                    padding-left: 1em;
                    font-style: italic;
                }
            `}</style>
        </div>
    );
};

export default RichTextEditor;