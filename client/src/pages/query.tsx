import { useRef, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertQuerySchema } from "@shared/schema";
import type { InsertQuery } from "@shared/schema";
import { BarChart3, Upload, FileSpreadsheet, Sparkles, Loader2, ArrowLeft, X } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Query() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const form = useForm<InsertQuery>({
    resolver: zodResolver(insertQuerySchema),
    defaultValues: {
      query: "",
      csvId: undefined,
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch("/api/upload-csv", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Failed to upload file");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "File uploaded successfully",
        description: `${data.filename} has been processed with ${data.rowCount} rows`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/csv-uploads"] });
      form.setValue("csvId", data.id);
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "There was an error uploading your file. Please try again.",
        variant: "destructive",
      });
    }
  });

  const queryMutation = useMutation({
    mutationFn: async (queryData: InsertQuery) => {
      const latestUploadId = uploads?.[0]?.id;
      return apiRequest("POST", "/api/query", {
        ...queryData,
        csvId: queryData.csvId || latestUploadId,
      });
    },
    onSuccess: () => {
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/queries"] });
    },
    onError: () => {
      toast({
        title: "Query failed",
        description: "There was an error processing your query. Please try again.",
        variant: "destructive",
      });
    }
  });

  const { data: uploads } = useQuery<any[]>({
    queryKey: ["/api/csv-uploads"],
  });

  const { data: latestQuery } = useQuery<any>({
    queryKey: ["/api/queries"],
    select: (data: any[]) => data?.[0], // Get most recent query
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "text/csv") {
      setSelectedFile(file);
      uploadMutation.mutate(file);
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select a CSV file",
        variant: "destructive",
      });
    }
  };

  const onSubmit = (data: InsertQuery) => {
    queryMutation.mutate(data);
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-heading font-bold text-foreground" data-testid="text-page-title">OptiChain</h1>
              <p className="text-xs text-muted-foreground" data-testid="text-page-subtitle">AI Query Interface</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/dashboard" data-testid="link-dashboard">
              <Button variant="ghost" className="gap-2" data-testid="button-back-dashboard">
                <ArrowLeft className="w-4 h-4" />
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-heading font-bold text-foreground mb-2" data-testid="text-main-heading">AI Query Interface</h2>
          <p className="text-muted-foreground" data-testid="text-main-description">Upload your supply chain data and ask intelligent questions to get actionable insights</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* File Upload Card */}
          <Card data-testid="card-upload">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Upload className="w-5 h-5" />
                Upload CSV Data
              </CardTitle>
              <CardDescription>Upload your supply chain data in CSV format</CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-muted/30"
                onClick={() => fileInputRef.current?.click()}
                data-testid="div-dropzone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileSelect}
                  data-testid="input-file"
                />
                
                {uploadMutation.isPending ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" data-testid="icon-uploading" />
                    <p className="text-sm font-medium text-foreground" data-testid="text-upload-status">Uploading...</p>
                  </div>
                ) : selectedFile || uploads?.length ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileSpreadsheet className="w-6 h-6 text-primary" data-testid="icon-file" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground" data-testid="text-filename">
                        {selectedFile?.name || uploads?.[0]?.filename}
                      </p>
                      <p className="text-xs text-muted-foreground" data-testid="text-row-count">
                        {uploads?.[0] && `${uploads[0].rowCount} rows uploaded`}
                      </p>
                    </div>
                    {selectedFile && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => { e.stopPropagation(); removeFile(); }}
                        data-testid="button-remove-file"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Remove
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                      <Upload className="w-6 h-6 text-muted-foreground" data-testid="icon-upload-placeholder" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground mb-1" data-testid="text-upload-prompt">Click to upload CSV file</p>
                      <p className="text-xs text-muted-foreground" data-testid="text-upload-hint">Or drag and drop your file here</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Query Input Card */}
          <Card data-testid="card-query-input">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Sparkles className="w-5 h-5" />
                Ask OptiChain
              </CardTitle>
              <CardDescription>Enter your question about the data</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="query"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="E.g., What are the top 5 suppliers by delivery performance? Which inventory items need restocking?"
                            className="min-h-32 resize-none"
                            data-testid="textarea-query"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage data-testid="text-query-error" />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit"
                    disabled={queryMutation.isPending}
                    className="w-full gap-2"
                    size="lg"
                    data-testid="button-submit-query"
                  >
                    {queryMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" data-testid="icon-processing" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Ask OptiChain
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* AI Response Display */}
        {(queryMutation.data || latestQuery) && (
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-purple-500/5" data-testid="card-response">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Sparkles className="w-5 h-5 text-primary" />
                AI Response
              </CardTitle>
              <CardDescription>Based on your uploaded data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-card rounded-lg p-6 shadow-sm">
                <div className="mb-4 pb-4 border-b">
                  <p className="text-sm font-semibold text-muted-foreground mb-2">Your Question:</p>
                  <p className="text-foreground" data-testid="text-query-echo">{queryMutation.data?.query || latestQuery?.query}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">Answer:</p>
                  <div className="prose prose-sm max-w-none text-foreground" data-testid="text-response">
                    {queryMutation.data?.response || latestQuery?.response}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Example Queries */}
        {!queryMutation.data && !latestQuery && (
          <Card data-testid="card-examples">
            <CardHeader>
              <CardTitle className="font-heading">Example Queries</CardTitle>
              <CardDescription>Try asking OptiChain these questions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  "What are the top 5 suppliers by reliability?",
                  "Which products have the lowest inventory levels?",
                  "What's the average delivery time across all routes?",
                  "Identify suppliers with declining performance trends"
                ].map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => form.setValue("query", example)}
                    className="text-left p-3 rounded-lg border hover:border-primary/50 hover:bg-muted/50 transition-colors text-sm"
                    data-testid={`button-example-${idx}`}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
