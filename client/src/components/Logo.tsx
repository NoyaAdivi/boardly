export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <a href="/" className="logo" aria-label="Boardly, לדף הבית">
      <img src="/logo.svg" width={size} height={size} alt="" />
      <span className="logo-text">Boardly</span>
    </a>
  );
}
