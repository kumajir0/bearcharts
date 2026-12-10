export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-10 text-center">
      {Icon && (
        <div className="rounded-lg bg-muted p-3 text-muted-foreground">
          <Icon className="size-5" />
        </div>
      )}
      {title && <p className="font-medium">{title}</p>}
      {children && <p className="max-w-md text-sm text-muted-foreground">{children}</p>}
      {action}
    </div>
  );
}
