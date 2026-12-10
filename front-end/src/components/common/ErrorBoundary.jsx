import { Component } from "react";
import { Button } from "@/components/ui/button";
export class ErrorBoundary extends Component {
    state = { error: null };
    static getDerivedStateFromError(error) {
        return { error };
    }
    componentDidCatch(error, info) {
        console.error("Unhandled error caught by ErrorBoundary:", error, info);
    }
    render() {
        if (this.state.error) {
            return (<div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center p-8">
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            An unexpected error occurred. Refresh the page or contact support if
            the problem persists.
          </p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Refresh page
          </Button>
        </div>);
        }
        return this.props.children;
    }
}
