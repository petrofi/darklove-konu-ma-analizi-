export function Button({ className = "", ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-2xl px-4 py-2 bg-black text-white hover:opacity-90 transition ${className}`}
      {...props}
    />
  );
}
