import { Calculator } from "@/components/calculator";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-6xl">
        <Calculator />
      </div>
    </main>
  );
}
