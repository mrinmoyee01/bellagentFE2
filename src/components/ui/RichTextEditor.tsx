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
    Type,
    Undo,
    Redo
} from 'lucide-react';
import { Box, Divider, IconButton, Toolbar, Paper, Typography } from '@mui/material';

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
        <Paper elevation={1} sx={{ border: '1px solid #e0e0e0' }}>
            {/* Toolbar */}
            <Toolbar 
                sx={{ 
                    minHeight: '48px !important',
                    bgcolor: '#f5f5f5',
                    borderBottom: '1px solid #e0e0e0',
                    px: 2,
                    gap: 0.5,
                    flexWrap: 'wrap'
                }}
            >
                {/* Heading Dropdown */}
                <select 
                    onChange={(e) => formatHeading(parseInt(e.target.value))}
                    style={{
                        marginRight: '8px',
                        padding: '4px 8px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        fontSize: '14px'
                    }}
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
                        return <Divider orientation="vertical" flexItem key={index} sx={{ mx: 1 }} />;
                    }
                    
                    return (
                        <IconButton
                            key={index}
                            size="small"
                            onClick={button.action ? button.action : () => executeCommand(button.command!)}
                            title={button.tooltip}
                            sx={{ 
                                p: 0.5,
                                '&:hover': { bgcolor: '#e0e0e0' }
                            }}
                        >
                            {button.icon}
                        </IconButton>
                    );
                })}
            </Toolbar>

            {/* Editor */}
            <Box
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                suppressContentEditableWarning={true}
                sx={{
                    minHeight: `${minHeight}px`,
                    padding: 2,
                    outline: 'none',
                    lineHeight: 1.6,
                    fontSize: '16px',
                    '&:empty::before': {
                        content: `"${placeholder}"`,
                        color: '#aaa',
                        fontStyle: 'italic'
                    },
                    '& h1': { fontSize: '2em', fontWeight: 'bold', margin: '0.67em 0' },
                    '& h2': { fontSize: '1.5em', fontWeight: 'bold', margin: '0.75em 0' },
                    '& h3': { fontSize: '1.17em', fontWeight: 'bold', margin: '0.83em 0' },
                    '& h4': { fontSize: '1em', fontWeight: 'bold', margin: '1.12em 0' },
                    '& p': { margin: '1em 0' },
                    '& ul, & ol': { margin: '1em 0', paddingLeft: '40px' },
                    '& li': { margin: '0.5em 0' },
                    '& a': { color: '#1976d2', textDecoration: 'underline' },
                    '& img': { maxWidth: '100%', height: 'auto', display: 'block', margin: '1em 0' },
                    '& blockquote': { 
                        borderLeft: '4px solid #ccc', 
                        margin: '1em 0', 
                        paddingLeft: '1em',
                        fontStyle: 'italic'
                    }
                }}
            />
        </Paper>
    );
};

export default RichTextEditor;