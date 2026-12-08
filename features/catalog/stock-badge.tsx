import { Badge } from "@/components/ui/badge";
import { stockLevel } from "@/lib/catalog/data";

export function StockBadge({ stock }: { stock: number }) {
  const level = stockLevel(stock);
  if (level === "out") return <Badge tone="urgent">Out of stock</Badge>;
  if (level === "low") return <Badge tone="warn">Low stock · {stock}</Badge>;
  return <Badge tone="good">In stock · {stock}</Badge>;
}
