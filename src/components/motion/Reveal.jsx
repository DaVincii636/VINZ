// Plain wrapper: content appears directly, without fade-in animation.
export default function Reveal({ as: Tag = 'div', delay, className = '', children, ...rest }) {
  return (
    <Tag className={className} {...rest}>
      {children}
    </Tag>
  );
}
