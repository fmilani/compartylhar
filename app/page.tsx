import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center">
      <h1 className="brand-text text-4xl font-bold">
        Faça as contas da sua festa com facilidade
      </h1>
      <Link href="/party" className="text-xl font-light hover:underline">
        Começar →
      </Link>
    </div>
  );
}
