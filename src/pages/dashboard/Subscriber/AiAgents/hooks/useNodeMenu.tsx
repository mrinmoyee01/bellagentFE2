import React, { useState, useRef, useEffect } from 'react';
import '@xyflow/react/dist/style.css';
import { MoreVertical, } from 'lucide-react';
import { createPortal } from 'react-dom';



export function useNodeMenu(actions: { label: string, onClick: () => void }[]) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0 });
    const menuRef = useRef<HTMLDivElement | null>(null);
    const container = useRef(document.createElement('div'));

    const toggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setPos({ top: r.top + window.scrollY + r.height, left: r.left + window.scrollX - 120 });
        setOpen(o => !o);
    };

    // click-outside to close
    useEffect(() => {
        if (!open) return;
        const onDoc = (ev: globalThis.MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(ev.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onDoc);
        return () => document.removeEventListener('mousedown', onDoc);
    }, [open]);

    // attach container
    useEffect(() => {
        document.body.appendChild(container.current);
        return () => void document.body.removeChild(container.current);
    }, []);

    const Menu = open ? createPortal(
        <div ref={menuRef} style={{
            position: 'absolute', top: pos.top, left: pos.left,
            background: '#fff', border: '1px solid #ccc', borderRadius: 6,
            zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: 160
        }}>
            {actions.map(a => (
                <div key={a.label}
                    onClick={() => { a.onClick(); setOpen(false); }}
                    style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}>
                    {a.label}
                </div>
            ))}
        </div>,
        container.current
    ) : null;

    const Trigger = <MoreVertical size={16} onClick={toggle} style={{ cursor: 'pointer' }} />;

    return { Trigger, Menu };
}