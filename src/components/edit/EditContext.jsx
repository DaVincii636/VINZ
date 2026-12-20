import { createContext, useContext } from 'react';
import './EditContext.css';

export const EditContext = createContext({ editing: false, updateField: () => {}, techs: {}, openTech: () => {} });

export const useEdit = () => useContext(EditContext);

// Plain text normally. In edit mode it becomes editable right on the page.
export function EditableText({ as: Tag = 'span', path, value, multiline = false, className = '' }) {
  const { editing, updateField } = useEdit();

  if (!editing) {
    return <Tag className={className}>{value}</Tag>;
  }

  const onBlur = (e) => {
    const next = multiline
      ? e.currentTarget.innerText.trim()
      : e.currentTarget.textContent.replace(/\s+/g, ' ').trim();
    if (next !== value) updateField(path, next);
  };

  const onKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      className={className}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      {value}
    </Tag>
  );
}
