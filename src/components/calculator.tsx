"use client";

import { useState, useMemo, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Pie, PieChart, Cell } from "recharts";
import { Bot, LineChart } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getReinvestmentAdvice } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Please enter a valid amount." })
    .min(1, "Principal must be greater than 0."),
  rate: z.coerce
    .number({ invalid_type_error: "Please enter a valid rate." })
    .min(0.01, "Interest rate must be greater than 0."),
  years: z.coerce
    .number({ invalid_type_error: "Please enter a valid period." })
    .min(0.1, "Period must be greater than 0."),
  compounding: z.enum([
    "annually",
    "semi-annually",
    "quarterly",
    "monthly",
  ]),
  marketTrends: z.string().min(10, "Please provide some market trends for an accurate analysis."),
});

type FormValues = z.infer<typeof formSchema>;

type CalculationResult = {
  principal: number;
  maturityValue: number;
  totalInterest: number;
};

export function Calculator() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 100000,
      rate: 6.5,
      years: 5,
      compounding: "annually",
      marketTrends: "The central bank is expected to hold interest rates steady for the next quarter, with a potential rate cut later in the year. Inflation is currently moderate but showing signs of ticking up.",
    },
  });

  function onSubmit(data: FormValues) {
    const P = data.principal;
    const r = data.rate / 100;
    const t = data.years;
    const n = {
      annually: 1,
      "semi-annually": 2,
      quarterly: 4,
      monthly: 12,
    }[data.compounding];

    const maturityValue = P * Math.pow(1 + r / n, n * t);
    const totalInterest = maturityValue - P;
    setResult({ principal: P, maturityValue, totalInterest });
  }

  const handleGetAdvice = () => {
    const data = form.getValues();
    const validation = formSchema.safeParse(data);
    if (!validation.success) {
      // Trigger validation to show errors
      form.trigger();
      return;
    }

    startTransition(async () => {
      try {
        const response = await getReinvestmentAdvice({
          fdAmount: data.principal,
          interestRate: data.rate,
          period: data.years,
          compoundingFrequency: data.compounding,
          marketTrends: data.marketTrends,
        });
        setAdvice(response.reinvestAdvise);
      } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to get reinvestment advice. Please try again.",
        });
      }
    });
  };

  const chartData = useMemo(() => {
    if (!result) return [];
    return [
      { name: "Principal", value: result.principal, fill: "var(--color-principal)" },
      { name: "Interest", value: result.totalInterest, fill: "var(--color-interest)" },
    ];
  }, [result]);

  const chartConfig = {
    principal: {
      label: "Principal",
      color: "hsl(var(--primary))",
    },
    interest: {
      label: "Interest",
      color: "hsl(var(--accent))",
    },
  } satisfies ChartConfig;
  
  const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);


  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-3xl font-bold font-headline">
          Fixed Deposit Calculator
        </CardTitle>
        <CardDescription>
          Calculate your FD returns and get AI-powered reinvestment advice.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 lg:gap-12">
            <div className="md:pr-8 lg:pr-12 md:border-r">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="principal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Investment Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 100000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Interest Rate (% p.a.)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="e.g., 6.5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="years"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Investment Period (Years)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="e.g., 5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="compounding"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Compounding Frequency</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select compounding frequency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="annually">Annually</SelectItem>
                          <SelectItem value="semi-annually">
                            Semi-Annually
                          </SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  <LineChart className="mr-2 h-4 w-4" /> Calculate Maturity
                </Button>
              </form>
            </div>
            <div className="flex flex-col items-center justify-center mt-8 md:mt-0">
              {result ? (
                <div className="w-full text-center">
                  <p className="text-muted-foreground">Maturity Value</p>
                  <p className="text-4xl font-bold text-primary my-2">
                    {formatCurrency(result.maturityValue)}
                  </p>
                  <div className="flex justify-around mt-4 text-sm">
                      <div>
                          <p className="text-muted-foreground">Principal</p>
                          <p className="font-semibold">{formatCurrency(result.principal)}</p>
                      </div>
                      <div>
                          <p className="text-muted-foreground">Total Interest</p>
                          <p className="font-semibold text-accent">{formatCurrency(result.totalInterest)}</p>
                      </div>
                  </div>
                  <ChartContainer
                    config={chartConfig}
                    className="mx-auto aspect-square h-[250px] w-full max-w-[250px] mt-4"
                  >
                    <PieChart>
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent hideLabel formatter={(value) => formatCurrency(value as number)} />}
                      />
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        strokeWidth={5}
                        outerRadius={80}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p className="text-lg">Your results will be displayed here.</p>
                  <p className="text-sm">
                    Fill in the details and click "Calculate Maturity".
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <Separator className="my-6" />
        <CardFooter className="flex-col items-start gap-4">
          <div className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-semibold font-headline">
              Maturity Prediction Tool
            </h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Provide current market trends to get AI-powered advice on whether to
            re-invest your FD upon maturity.
          </p>
          <div className="w-full space-y-4">
            <FormField
              control={form.control}
              name="marketTrends"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Market Trends</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Interest rates are expected to rise..."
                      className="resize-none"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button onClick={handleGetAdvice} disabled={isPending} className="w-full sm:w-auto">
              {isPending ? 'Getting Advice...' : 'Get Re-investment Advice'}
            </Button>

            {isPending && (
              <div className="space-y-2 pt-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
              </div>
            )}
            {advice && !isPending && (
              <div className="mt-4 rounded-lg border bg-secondary/50 p-4 text-sm">
                  <p className="font-medium text-secondary-foreground">{advice}</p>
              </div>
            )}
          </div>
        </CardFooter>
      </Form>
    </Card>
  );
}
