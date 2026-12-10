import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { money2, signedMoney } from "@/lib/format";

// Every triggered sale. Each row has a TP or SL marker on the price chart.
export function TradeHistoryTable({ trades, pageSize = 10 }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(trades.length / pageSize));
  const current = Math.min(page, totalPages);
  const rows = trades.slice((current - 1) * pageSize, current * pageSize);

  return (
    <Card>
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold">Trade history</CardTitle>
        <CardDescription>Triggered sell actions from the latest backtest run.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-3 rounded-md border border-border/70 bg-muted/30 p-3 text-xs text-muted-foreground space-y-1.5">
          <p>
            <span className="font-medium text-foreground">TP</span> = Take Profit (sell when the gain reaches your threshold),{" "}
            <span className="font-medium text-foreground">SL</span> = Stop Loss (sell when the loss reaches your threshold).
          </p>
          <p><span className="font-medium text-foreground">Price</span> = closing price that day (USD per 1 unit, e.g. 1 BTC).</p>
          <p><span className="font-medium text-foreground">Amount</span> = quantity sold (units of the asset, not USD).</p>
        </div>

        {trades.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No sell trades were triggered in this run. Try a lower threshold, a different date range, or a larger sell percentage.
          </p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type (TP/SL)</TableHead>
                  <TableHead>Price (USD / unit)</TableHead>
                  <TableHead>Amount (units sold)</TableHead>
                  <TableHead>Proceeds</TableHead>
                  <TableHead>Realized Profit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((t) => (
                  <TableRow key={t.date}>
                    <TableCell>{t.date}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${t.type === "takeProfit" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                        {t.type === "takeProfit" ? "TP" : "SL"}
                      </span>
                    </TableCell>
                    <TableCell>{money2(t.price)}</TableCell>
                    <TableCell>{t.units.toFixed(6)}</TableCell>
                    <TableCell>{money2(t.proceeds)}</TableCell>
                    <TableCell className={t.profit >= 0 ? "text-green-600" : "text-red-600"}>{signedMoney(t.profit)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="mt-4 flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                Showing {(current - 1) * pageSize + 1}-{Math.min(current * pageSize, trades.length)} of {trades.length}
              </span>
              <Pagination className="mx-0 w-auto justify-end">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#" className={current === 1 ? "pointer-events-none opacity-50" : undefined}
                      onClick={(e) => { e.preventDefault(); setPage(Math.max(1, current - 1)); }}
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" isActive size="default" onClick={(e) => e.preventDefault()}>
                      Page {current} / {totalPages}
                    </PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      href="#" className={current === totalPages ? "pointer-events-none opacity-50" : undefined}
                      onClick={(e) => { e.preventDefault(); setPage(Math.min(totalPages, current + 1)); }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
