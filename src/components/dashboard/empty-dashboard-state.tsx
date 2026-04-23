import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function EmptyDashboardState() {
  return (
    <Card className="border-dashed bg-[#F8F8FD]">
      <CardHeader>
        <CardTitle>No cases yet</CardTitle>
        <CardDescription>
          Generate your first counseling scenario in a few minutes and start refining it for your voice agent.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link href="/cases/new">Create Your First Case</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
