import { ArrowLeft, FileQuestion, Home } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 min-h-screen flex flex-col items-center justify-center py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        <Card className="flex flex-col items-center">
          <CardHeader className="w-full text-center space-y-4 pb-2">
            <div className="flex justify-center">
              <div className="inline-flex items-center justify-center size-16 rounded-lg bg-muted text-muted-foreground">
                <FileQuestion className="size-8" aria-hidden />
              </div>
            </div>
            <p className="text-7xl font-bold tracking-tight text-muted-foreground">404</p>
            <CardTitle className="text-xl">Page not found</CardTitle>
            <CardDescription>The page you&apos;re looking for doesn&apos;t exist or has been moved. Check the URL or return to the home page.</CardDescription>
          </CardHeader>
          <CardContent className="pb-2 w-full" />
          <CardFooter className="w-full flex flex-col sm:flex-row gap-3 pt-4 justify-center">
            <Button variant="outline" size="lg" className="w-full sm:w-auto" startIcon={<ArrowLeft className="size-4" />} onClick={() => navigate(-1)}>
              Go back
            </Button>
            <Button size="lg" className="w-full sm:w-auto" startIcon={<Home className="size-4" />} onClick={() => navigate("/")}>
              Home
            </Button>
          </CardFooter>
        </Card>
        <p className="text-center text-xs text-muted-foreground font-medium">BearCharts</p>
      </div>
    </div>
  );
}
