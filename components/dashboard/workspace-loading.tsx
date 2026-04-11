import { Card } from "@/components/ui";

export function WorkspaceLoading({ message }: { message: string }) {
  return (
    <Card className="p-8">
      <div className="space-y-3">
        <div className="h-4 w-28 rounded-full bg-slate-200" />
        <div className="h-8 w-72 rounded-full bg-slate-200" />
        <div className="h-4 w-full max-w-2xl rounded-full bg-slate-100" />
        <div className="h-4 w-full max-w-xl rounded-full bg-slate-100" />
      </div>
      <p className="mt-5 text-[14px] text-slate-500">{message}</p>
    </Card>
  );
}
