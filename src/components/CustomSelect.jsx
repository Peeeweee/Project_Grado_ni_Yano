import { useState, useEffect, useRef } from 'react';

export default function CustomSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select option...',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [listMaxHeight, setListMaxHeight] = useState(240);
  const [isDragging, setIsDragging] = useState(false);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const scrollRef = useRef(null);
  const dragStateRef = useRef({ active: false, startY: 0, startScrollTop: 0, moved: false });

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom - 20;
        const spaceAbove = rect.top - 20;
        if (spaceBelow < 180 && spaceAbove > spaceBelow) {
          setOpenUpward(true);
          setListMaxHeight(Math.max(140, Math.min(260, Math.floor(spaceAbove))));
        } else {
          setOpenUpward(false);
          setListMaxHeight(Math.max(140, Math.min(260, Math.floor(spaceBelow))));
        }
      }
      return next;
    });
  };

  const handleSelect = (opt) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    onChange(opt);
    setIsOpen(false);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch') return; // Native touch scrolling is already smooth
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.active || !scrollRef.current) return;
    const delta = e.clientY - dragStateRef.current.startY;
    if (Math.abs(delta) > 4) {
      dragStateRef.current.moved = true;
    }
    scrollRef.current.scrollTop = dragStateRef.current.startScrollTop - delta;
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  return (
    <div className={`custom-dropdown ${isOpen ? 'is-open' : ''}`} ref={dropdownRef}>
      {label && <label className="field-label">{label}</label>}
      <button
        ref={triggerRef}
        type="button"
        className="custom-dropdown-trigger"
        onClick={handleToggle}
        aria-expanded={isOpen}
        title={value}
      >
        <span className="trigger-text">{value || placeholder}</span>
        <span className="trigger-chevron" aria-hidden="true" />
      </button>

      {isOpen && (
        <>
          <div className="dropdown-mobile-backdrop" onClick={() => setIsOpen(false)} />
          <div
            className={`custom-dropdown-options ${openUpward ? 'open-upward' : ''}`}
            role="listbox"
          >
            <div className="dropdown-sheet-handle" aria-hidden="true" />
            {label && (
              <div className="dropdown-sheet-header">
                <span>{label}</span>
                <button
                  type="button"
                  className="dropdown-sheet-close"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close selector"
                >
                  ✕
                </button>
              </div>
            )}

            <div
              ref={scrollRef}
              className={`dropdown-options-scroll ${isDragging ? 'is-dragging' : ''}`}
              style={{ maxHeight: `${listMaxHeight}px` }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              {options.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  role="option"
                  aria-selected={opt === value}
                  className={`custom-dropdown-option ${opt === value ? 'is-selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(opt);
                  }}
                >
                  <span className="option-text">{opt}</span>
                  {opt === value && <span className="option-check">✓</span>}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
