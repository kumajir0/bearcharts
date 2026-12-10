import { BookmarkPlus } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useSaveBacktest } from "@/hooks/useHistory";

export function SaveBacktestCard({ config }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const save = useSaveBacktest();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError("Give this backtest a name.");
    setError("");
    save.mutate(
      { name: name.trim(), config },
      {
        onSuccess: () => {
          setName("");
          toast.success("Backtest saved", { action: { label: "View", onClick: () => navigate("/home/history") } });
        },
        onError: (err) => setError(err.message),
      },
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <BookmarkPlus className="size-5 text-muted-foreground" />
          Save this backtest
        </CardTitle>
        <CardDescription>
          {user ? "The server runs it again before saving, so the saved numbers are always correct." : "Log in to keep this backtest and open it again later."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {user ? (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 sm:items-start" noValidate>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="save-name" className="sr-only">Name</Label>
              <Input
                id="save-name" placeholder="e.g. Weekly $100 + take profit" maxLength={80} value={name}
                aria-invalid={error ? true : undefined}
                onChange={(e) => { setName(e.target.value); setError(""); }}
              />
              {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
            </div>
            <Button type="submit" loading={save.isPending}>Save backtest</Button>
          </form>
        ) : (
          <div className="flex gap-3">
            <Button asChild><Link to="/log-in" state={{ from: location }}>Log in</Link></Button>
            <Button asChild variant="outline"><Link to="/sign-up" state={{ from: location }}>Create account</Link></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
