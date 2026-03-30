import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import wordWorksLogo from "@assets/image_1774857190890.png";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, CheckCircle2, AlertCircle, Clock, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Types mapping configuration
type Template = "PTP" | "RTP" | "EOD";
type Language = "english" | "hindi" | "telugu" | "gujarati" | "tamil" | "kannada";

interface FormValues {
  template: Template;
  language: Language;
  to: string;
  name?: string;
  account_no?: string;
  amount?: string;
  ptp_date?: string;
  due_day?: string;
  due_date?: string;
}

interface ApiResponse {
  type: "success" | "error";
  message: string;
  id?: string;
  raw?: any;
}

// Configuration mappings per prompt requirements
const TEMPLATE_FIELDS: Record<Exclude<Template, "EOD">, Record<Language, string[]>> = {
  PTP: {
    english: ["name", "amount", "account_no", "ptp_date", "due_day", "due_date"],
    hindi: ["name", "account_no", "amount", "ptp_date", "due_day"],
    telugu: ["name", "account_no", "ptp_date", "amount", "due_day", "due_date"],
    gujarati: ["name", "amount", "account_no", "ptp_date", "due_day", "due_date"],
    tamil: ["name", "amount", "account_no", "ptp_date", "due_day", "due_date"],
    kannada: ["name", "amount", "account_no", "ptp_date", "due_day", "due_date"],
  },
  RTP: {
    english: ["name", "amount", "account_no", "due_day", "due_date"],
    hindi: ["name", "amount", "account_no", "due_day", "due_date"],
    telugu: ["name", "account_no", "amount", "due_day", "due_date"],
    gujarati: ["name", "account_no", "amount", "due_day", "due_date"],
    tamil: ["name", "account_no", "amount", "due_day", "due_date"],
    kannada: ["name", "amount", "account_no", "due_day", "due_date"],
  },
};

const FIELD_LABELS: Record<string, { label: string; placeholder: string }> = {
  name: { label: "Customer Name", placeholder: "e.g. John Doe" },
  account_no: { label: "Account Number", placeholder: "e.g. 1002345678" },
  amount: { label: "Amount (₹)", placeholder: "e.g. 5000" },
  ptp_date: { label: "PTP Date", placeholder: "e.g. 28 October" },
  due_day: { label: "Due Day", placeholder: "e.g. Tuesday" },
  due_date: { label: "Due Date", placeholder: "e.g. 30 October" },
};

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
  { value: "telugu", label: "Telugu" },
  { value: "gujarati", label: "Gujarati" },
  { value: "tamil", label: "Tamil" },
  { value: "kannada", label: "Kannada" },
];

export default function Home() {
  const [response, setResponse] = useState<ApiResponse | null>(null);
  
  const {
    register,
    handleSubmit,
    watch,
    control,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      template: "PTP",
      language: "english",
      to: "",
    },
    // This helps remove unregistered fields from the payload
    shouldUnregister: true, 
  });

  const selectedTemplate = watch("template");
  const selectedLanguage = watch("language");

  // Handle EOD special case
  useEffect(() => {
    if (selectedTemplate === "EOD") {
      toast("EOD Template is Coming Soon!", {
        icon: <Clock className="w-5 h-5 text-amber-500" />,
        className: "bg-amber-50 border-amber-200 text-amber-800",
      });
    }
  }, [selectedTemplate]);

  const activeFields =
    selectedTemplate === "EOD"
      ? []
      : TEMPLATE_FIELDS[selectedTemplate as Exclude<Template, "EOD">][selectedLanguage] || [];

  const onSubmit = async (data: FormValues) => {
    setResponse(null);
    
    try {
      const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/api/whatsapp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        setResponse({
          type: "error",
          message: json.error || "Failed to send message via Ikontel API.",
          raw: json,
        });
        toast.error("Failed to send message");
      } else {
        setResponse({
          type: "success",
          message: "Message dispatched successfully.",
          id: json.message_id || `msg_${Math.random().toString(36).substr(2, 9)}`,
          raw: json,
        });
        toast.success("WhatsApp message sent!");
        
        // Optionally reset form except for template and language
        // resetField("to");
        // activeFields.forEach(f => resetField(f as any));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error occurred";
      setResponse({ type: "error", message: msg });
      toast.error("Network Error");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-50 via-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Top bar with logo */}
      <div className="absolute top-0 left-0 right-0 px-6 py-4 flex items-center justify-end">
        <img
          src={wordWorksLogo}
          alt="WordWorks AI"
          className="h-7 object-contain"
        />
      </div>
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3"
        >
          <div className="mx-auto w-16 h-16 bg-white rounded-2xl shadow-xl shadow-primary/10 flex items-center justify-center border border-primary/10 mb-6">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">
            WhatsApp Trigger
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Manually dispatch formatted collection messages.
          </p>
        </motion.div>

        {/* Main Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-3xl shadow-xl shadow-black/5 border border-border/50 overflow-hidden"
        >
          <div className="p-6 sm:p-10">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Top Controls Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <Label htmlFor="template">Message Template</Label>
                  <div className="relative">
                    <select
                      id="template"
                      {...register("template")}
                      className="flex h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all cursor-pointer"
                    >
                      <option value="PTP">Promise to Pay (PTP)</option>
                      <option value="RTP">Refuse to Pay (RTP)</option>
                      <option value="EOD">End of Day (EOD)</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Label htmlFor="language">Language</Label>
                  <div className="relative">
                    <select
                      id="language"
                      {...register("language")}
                      disabled={selectedTemplate === "EOD"}
                      className="flex h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all cursor-pointer disabled:opacity-50 disabled:bg-slate-50"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Content Area */}
              <AnimatePresence mode="wait">
                {selectedTemplate === "EOD" ? (
                  <motion.div
                    key="eod-state"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-amber-50 border border-amber-100 rounded-2xl p-8 text-center"
                  >
                    <Clock className="w-12 h-12 text-amber-400 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-amber-900 mb-1">Coming Soon</h3>
                    <p className="text-amber-700 text-sm">The End of Day template is currently under development.</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-8"
                  >
                    <hr className="border-border/60" />
                    
                    <div className="space-y-6">
                      <div className="space-y-2.5">
                        <Label htmlFor="to" className="flex items-center gap-2">
                          <Smartphone className="w-4 h-4 text-muted-foreground" />
                          To Phone Number <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="to"
                          placeholder="e.g. 919876543210"
                          {...register("to", { required: "Phone number is required" })}
                          error={errors.to?.message}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {activeFields.map((fieldKey) => {
                          const config = FIELD_LABELS[fieldKey];
                          if (!config) return null;
                          return (
                            <div key={fieldKey} className="space-y-2.5">
                              <Label htmlFor={fieldKey}>
                                {config.label} <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                id={fieldKey}
                                placeholder={config.placeholder}
                                {...register(fieldKey as keyof FormValues, { 
                                  required: `${config.label} is required` 
                                })}
                                error={errors[fieldKey as keyof FormValues]?.message}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full"
                      isLoading={isSubmitting}
                    >
                      {!isSubmitting && <Send className="w-5 h-5 mr-2" />}
                      Dispatch Message
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </motion.div>

        {/* Response Panel */}
        <AnimatePresence>
          {response && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={cn(
                "rounded-3xl p-6 sm:p-8 border shadow-lg",
                response.type === "success" 
                  ? "bg-green-50/50 border-green-200 shadow-green-900/5" 
                  : "bg-red-50/50 border-red-200 shadow-red-900/5"
              )}
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "p-3 rounded-full mt-1",
                  response.type === "success" ? "bg-green-100" : "bg-red-100"
                )}>
                  {response.type === "success" 
                    ? <CheckCircle2 className="w-6 h-6 text-green-600" />
                    : <AlertCircle className="w-6 h-6 text-red-600" />
                  }
                </div>
                <div className="space-y-2">
                  <h3 className={cn(
                    "text-lg font-bold",
                    response.type === "success" ? "text-green-900" : "text-red-900"
                  )}>
                    {response.type === "success" ? "Success!" : "Action Failed"}
                  </h3>
                  <p className={cn(
                    "text-sm leading-relaxed",
                    response.type === "success" ? "text-green-800" : "text-red-800"
                  )}>
                    {response.message}
                  </p>
                  
                  {response.id && (
                    <div className="mt-4 pt-4 border-t border-green-200/50">
                      <p className="text-xs font-mono text-green-700 bg-green-100/50 px-3 py-2 rounded-lg inline-block">
                        ID: {response.id}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
