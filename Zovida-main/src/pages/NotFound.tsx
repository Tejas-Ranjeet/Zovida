import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 text-center">
      <div className="space-y-6 max-w-md w-full bg-white p-12 rounded-2xl shadow-sm border">
        <div className="flex justify-center">
            <div className="bg-red-50 p-4 rounded-full">
                <AlertCircle className="h-12 w-12 text-red-500" />
            </div>
        </div>
        <div className="space-y-2">
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-slate-900">404</h1>
            <p className="text-xl font-medium text-slate-900">Page not found</p>
            <p className="text-slate-500">
            Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
            </p>
        </div>
        <div className="pt-4">
            <Button asChild size="lg" className="w-full">
                <Link to="/">Return to Home</Link>
            </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
