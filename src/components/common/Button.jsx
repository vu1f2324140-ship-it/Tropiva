export default function Button({ children, variant = "primary", onClick, type = "button", style }) {
  const baseClass = "btn";
  const variantClass = variant === "primary" ? "btn-primary" : "btn-secondary";
  
  return (
    <button 
      type={type} 
      className={`${baseClass} ${variantClass}`} 
      onClick={onClick}
      style={style}
    >
      {children}
    </button>
  );
}
