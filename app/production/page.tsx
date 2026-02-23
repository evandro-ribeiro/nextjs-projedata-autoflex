"use client";

import { useState } from "react";
import { ProductionService } from "@/services/api";

interface SuggestionItem {
  productName: string;
  quantityToProduce: number;
  unitPrice: number;
}

interface ProductionSuggestion {
  suggestions: SuggestionItem[];
  totalValue: number;
}

export default function ProductionSuggestionPage() {
  const [suggestions, setSuggestions] = useState<ProductionSuggestion>({
    suggestions: [],
    totalValue: 0,
  });
  const [loading, setLoading] = useState(false);
  const [totalEstimatedValue, setTotalEstimatedValue] = useState(0);

  const calculateSuggestions = async () => {
    setLoading(true);
    try {
      const response = await ProductionService.getSuggestion();
      const data: ProductionSuggestion = response.data;

      setSuggestions(data);
      setTotalEstimatedValue(data.totalValue);
    } catch (error) {
      console.error("Error fetching suggestions", error);
      alert("Failed to calculate suggestions. Check API connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gray-100 min-h-screen p-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">
          Sugestões de Produção
        </h1>
        <button
          onClick={calculateSuggestions}
          disabled={loading}
          className="bg-purple-600 text-white text-sm md:text-base px-4 py-2 rounded hover:bg-purple-700 disabled:bg-purple-400"
        >
          {loading ? "Calculando..." : "Calcule as sugestões"}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Valor total estimado:{" "}
          <span className="text-green-600">
            R$ {totalEstimatedValue.toFixed(2)}
          </span>
        </h2>
        <p className="text-gray-600">
          Priorizando produtos com maior valor estimado com base no estoque
          atual de matérias-primas.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full border-collapse text-center">
          <thead>
            <tr className="bg-gray-600 text-white border-b">
              <th className="p-4">Nome do Produto</th>
              <th className="p-4">Quantidade a Produzir</th>
              <th className="p-4">Valor Total (R$)</th>
            </tr>
          </thead>
          <tbody>
            {suggestions.suggestions.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  Clique no botão &quot;Calcule as sugestões&quot; para
                  processar os dados da API.
                </td>
              </tr>
            ) : (
              suggestions.suggestions.map((suggestion, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{suggestion.productName}</td>
                  <td className="p-4">{suggestion.quantityToProduce}</td>
                  <td className="p-4 text-green-700 font-semibold">
                    {(
                      suggestion.unitPrice * suggestion.quantityToProduce
                    ).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
