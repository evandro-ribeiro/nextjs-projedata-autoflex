import Link from "next/link";

export default function Home() {
  return (
    <section className="bg-gray-100 flex flex-col items-center justify-center min-h-screen p-6">
      <h1 className="text-2xl md:text-4xl text-center font-bold text-gray-800 mb-6">
        Desafio Projedata - Evandro Machado
      </h1>
      <p className="text-gray-600 mb-8 text-justify md:text-center max-w-2xl">
        Gerencie seus produtos, matérias-primas e descubra as melhores sugestões
        de produção com base no seu estoque atual.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-4xl">
        <Link
          href="/products"
          className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition text-center"
        >
          <h2 className="text-xl font-semibold text-blue-600">Produtos</h2>
          <p className="text-gray-500 mt-2">Gerencie o catálogo de produtos</p>
        </Link>
        <Link
          href="/raw-materials"
          className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition text-center"
        >
          <h2 className="text-xl font-semibold text-blue-600">
            Matérias-primas
          </h2>
          <p className="text-gray-500 mt-2">
            Gerencie matérias-primas e estoque
          </p>
        </Link>
        <Link
          href="/production"
          className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition text-center"
        >
          <h2 className="text-xl font-semibold text-blue-600">
            Sugestão de Produção
          </h2>
          <p className="text-gray-500 mt-2">
            Gerencie as sugestões de produção
          </p>
        </Link>
      </div>
    </section>
  );
}
