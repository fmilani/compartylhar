import Link from "next/link";

export default function PartyNotFound() {
  return (
    <div className="panel mx-auto mt-10 max-w-md text-center">
      <p className="text-5xl">🥲</p>
      <h1 className="mt-3 text-2xl font-extrabold">Festa não encontrada</h1>
      <p className="mt-2 text-muted">Confira o link com quem te convidou.</p>
      <Link href="/" className="btn-coral mt-5">
        Criar uma festa
      </Link>
    </div>
  );
}
