import { BookmarkCheck, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorMessage from "@/components/common/ErrorMessage";
import { PageHeader } from "@/components/common/PageHeader";
import { PageLoader } from "@/components/common/PageLoader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDeleteBacktest, useHistory } from "@/hooks/useHistory";
import { dateTime, describePlan, signedPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const roiClass = (n) => (n >= 0 ? "text-green-600" : "text-red-600");

export default function HistoryPage() {
  const history = useHistory();
  const remove = useDeleteBacktest();
  const navigate = useNavigate();
  const [toDelete, setToDelete] = useState(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        label="Your library" icon={BookmarkCheck} title="Saved Backtests"
        description="Open a saved backtest to run it again on stored prices, or delete it."
        actions={<Button asChild size="sm"><Link to="/home/backtest">New backtest</Link></Button>}
      />

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-lg font-semibold">History</CardTitle>
          <CardDescription>{history.isSuccess ? `${history.data.length} saved` : "Your saved runs"}</CardDescription>
        </CardHeader>
        <CardContent>
          {history.isPending && <PageLoader />}
          {history.isError && <ErrorMessage error={history.error} onRetry={history.refetch} />}
          {history.isSuccess && history.data.length === 0 && (
            <EmptyState
              icon={BookmarkCheck} title="No saved backtests yet"
              action={<Button asChild variant="outline" size="sm"><Link to="/home/backtest">Run a backtest</Link></Button>}
            >
              Run a backtest, then save it from the bottom of the results.
            </EmptyState>
          )}
          {history.isSuccess && history.data.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>ROI</TableHead>
                  <TableHead>Saved</TableHead>
                  <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{item.config.symbol}</Badge>
                        <span className="text-muted-foreground">{describePlan(item.config)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.config.startDate} → {item.config.endDate}</TableCell>
                    <TableCell>
                      <span className={cn("font-medium", roiClass(item.summary.plain.roi))}>{signedPercent(item.summary.plain.roi)}</span>
                      {item.summary.withTriggers && (
                        <span className="text-xs text-muted-foreground">
                          {" "}/ <span className={roiClass(item.summary.withTriggers.roi)}>{signedPercent(item.summary.withTriggers.roi)}</span> with triggers
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{dateTime(item.createdAt)}</TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button variant="ghost" size="sm" onClick={() => navigate("/home/backtest", { state: { config: item.config } })}>
                        <Play /> Open
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setToDelete(item)} aria-label={`Delete ${item.name}`}>
                        <Trash2 /> Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete saved backtest?"
        description={toDelete ? `"${toDelete.name}" will be removed. This cannot be undone.` : ""}
        confirmText="Delete"
        variant="destructive"
        loading={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          remove.mutate(toDelete.id, {
            onSuccess: () => { toast.success("Backtest deleted"); setToDelete(null); },
            onError: (err) => { toast.error(err.message); setToDelete(null); },
          })
        }
      />
    </div>
  );
}
