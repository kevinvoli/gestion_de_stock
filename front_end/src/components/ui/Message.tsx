export default function Message({ type = "danger", children }: { type?: "danger" | "success"; children: React.ReactNode }) {
  return children ? (
    <div className={`alert alert-${type}`} role={type === "danger" ? "alert" : "status"}>
      {children}
    </div>
  ) : null;
}
