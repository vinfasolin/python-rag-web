import { redirect } from "next/navigation";
import { Shell, Badge, Panel } from "@/components/ui";
import { WorkspaceClient } from "@/components/workspace-client";
import { getSessionCookie } from "@/lib/session";

export default async function WorkspacePage() {
  const session = await getSessionCookie();
  if (!session?.token) {
    redirect("/login");
  }

  return (
    <Shell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge className="mb-3">RAG Studio</Badge>
          <h1 className="text-3xl font-semibold">Workspace único do usuário final</h1>
          <p className="mt-2 text-sm text-muted">Tudo centralizado: coleção, upload, biblioteca, preview limpo e chat.</p>
        </div>
      </div>
      <WorkspaceClient user={session.user} />
      <Panel className="mt-6 p-4 text-sm text-muted">
        Nunca exponha chaves reais no código ou no navegador. Se uma chave foi colada em testes, gere outra no provedor.
      </Panel>
    </Shell>
  );
}
