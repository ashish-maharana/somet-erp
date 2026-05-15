import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export function SalesFilters({ searchParams }: { searchParams: { q?: string; stage?: string } }) {
  return (
    <form className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 md:grid-cols-[1fr_220px_auto]" action="/sales">
      <Input name="q" defaultValue={searchParams.q ?? ""} placeholder="Search customer, phone, location, product, source" />
      <Select name="stage" defaultValue={searchParams.stage ?? ""}>
        <option value="">All stages</option>
        <option value="new_inquiry">New Inquiry</option>
        <option value="drawing_stage">Drawing Stage</option>
        <option value="quotation_stage">Quotation Stage</option>
        <option value="order_confirmed">Order Confirmed</option>
        <option value="lost">Lost</option>
        <option value="archived">Archived</option>
      </Select>
      <Button variant="secondary">Filter</Button>
    </form>
  );
}
