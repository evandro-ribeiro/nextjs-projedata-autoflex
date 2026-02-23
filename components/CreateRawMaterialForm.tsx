"use client";

import { useState } from "react";
import { RawMaterialService } from "@/services/api";

interface CreateRawMaterialFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateRawMaterialForm({
  onSuccess,
  onCancel,
}: CreateRawMaterialFormProps) {
  const [name, setName] = useState("");
  const [stockQuantity, setStockQuantity] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name,
      stockQuantity: Number(stockQuantity),
    };

    try {
      await RawMaterialService.create(payload);
      onSuccess();
    } catch (error) {
      console.error("Failed to create raw material", error);
      alert("Falha ao criar matéria-prima. Por favor, tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Criar nova matéria-prima
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nome da Matéria-Prima
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              placeholder="Adicione um nome para a matéria-prima"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Quantidade em Estoque
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              value={stockQuantity}
              onChange={(e) => setStockQuantity(Number(e.target.value))}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
          >
            {isSubmitting ? "Salvando..." : "Salvar Matéria-Prima"}
          </button>
        </div>
      </form>
    </div>
  );
}
