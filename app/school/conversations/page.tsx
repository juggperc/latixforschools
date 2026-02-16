import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
import { requireSchoolSession } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export default async function SchoolConversationsPage() {
  const session = await requireSchoolSession();

  const conversations = await prisma.conversation.findMany({
    where: { schoolId: session.user.schoolId! },
    orderBy: { lastMessageAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
      leads: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    take: 40,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversation Audit Log</CardTitle>
      </CardHeader>
      <CardContent>
        {conversations.length === 0 ? (
          <p className="text-sm text-slate-500">No parent conversations yet.</p>
        ) : (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Last activity</TableHead>
                  <TableHead>Messages</TableHead>
                  <TableHead>Lead</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversations.map((conversation) => (
                  <TableRow key={conversation.id}>
                    <TableCell className="font-medium">{conversation.externalSessionId.slice(0, 18)}...</TableCell>
                    <TableCell>{formatDate(conversation.startedAt)}</TableCell>
                    <TableCell>{formatDate(conversation.lastMessageAt)}</TableCell>
                    <TableCell>{conversation.messages.length}</TableCell>
                    <TableCell>{conversation.leads.length > 0 ? <Badge variant="secondary">Captured</Badge> : "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {conversations.map((conversation) => (
              <details key={`${conversation.id}-messages`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <summary className="cursor-pointer text-sm font-medium text-slate-800">
                  View messages for session {conversation.externalSessionId.slice(0, 18)}...
                </summary>
                <div className="mt-4 space-y-3">
                  {conversation.messages.map((message) => (
                    <div key={message.id} className="rounded-md bg-white p-3 text-sm">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{message.role}</p>
                      <p className="text-slate-700 whitespace-pre-wrap">{message.content}</p>
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
