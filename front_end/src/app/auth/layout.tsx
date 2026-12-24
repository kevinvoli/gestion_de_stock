export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-connexion">
      <div className="login-box">
        <div className="login-logo">
          <b>Gestion</b> de stock
        </div>
        <div className="login-box-body">{children}</div>
      </div>
    </div>
  );
}
