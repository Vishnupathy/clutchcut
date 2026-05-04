export function IconButton({ icon: Icon, label, active, className = "", ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition ${
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
      } ${className}`}
      {...props}
    >
      <Icon size={18} />
    </button>
  );
}

