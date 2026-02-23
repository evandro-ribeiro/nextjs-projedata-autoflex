"use client";

import { useState, useEffect } from "react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setMaterials } from "@/store/slices/rawMaterialSlice";
import { RawMaterialService, ProductService } from "@/services/api";

interface CompositionForm {
  rawMaterialId: number | string;
  requiredQuantity: number;
}

interface CreateProductFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateProductForm({
  onSuccess,
  onCancel,
}: CreateProductFormProps) {
  const dispatch = useAppDispatch();
  const rawMaterials = useAppSelector((state) => state.rawMaterials.items);

  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [compositions, setCompositions] = useState<CompositionForm[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (rawMaterials.length === 0) {
      RawMaterialService.getAll()
        .then((res) => {
          dispatch(setMaterials(res.data));
        })
        .catch(console.error);
    }
  }, [dispatch, rawMaterials.length]);

  const handleAddComposition = () => {
    setCompositions([
      ...compositions,
      { rawMaterialId: "", requiredQuantity: 0 },
    ]);
  };

  const handleRemoveComposition = (index: number) => {
    const newCompositions = compositions.filter((_, i) => i !== index);
    setCompositions(newCompositions);
  };

  const handleCompositionChange = (
    index: number,
    field: keyof CompositionForm,
    value: string | number,
  ) => {
    const newCompositions = [...compositions];
    newCompositions[index] = { ...newCompositions[index], [field]: value };
    setCompositions(newCompositions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name,
      price,
      compositions: compositions.map((c) => ({
        rawMaterialId: Number(c.rawMaterialId),
        requiredQuantity: Number(c.requiredQuantity),
      })),
    };

    try {
      await ProductService.create(payload);
      onSuccess();
    } catch (error) {
      console.error("Failed to create product", error);
      alert("Falha ao criar produto. Verifique o console.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow mb-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Criar Novo Produto
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nome do Produto
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
              placeholder="Adicione um nome para o produto"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Preço (R$)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 mt-2">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-md font-medium text-gray-700">
              Composições (Matérias-Primas)
            </h3>
            <button
              type="button"
              onClick={handleAddComposition}
              className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200"
            >
              Adicionar Material
            </button>
          </div>

          {compositions.map((comp, index) => (
            <div
              key={index}
              className="flex gap-4 items-end mb-3 bg-gray-50 p-3 rounded"
            >
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Matéria-Prima
                </label>
                <select
                  required
                  value={comp.rawMaterialId}
                  onChange={(e) =>
                    handleCompositionChange(
                      index,
                      "rawMaterialId",
                      e.target.value,
                    )
                  }
                  className="block w-full border border-gray-300 rounded-md p-2 bg-white text-sm"
                >
                  <option value="">Selecione o material...</option>
                  {rawMaterials.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-32">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Quantidade
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={comp.requiredQuantity}
                  onChange={(e) =>
                    handleCompositionChange(
                      index,
                      "requiredQuantity",
                      Number(e.target.value),
                    )
                  }
                  className="block w-full border border-gray-300 rounded-md p-2 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveComposition(index)}
                className="text-red-500 hover:text-red-700 p-2 font-bold"
                title="Remove"
              >
                X
              </button>
            </div>
          ))}

          {compositions.length === 0 && (
            <p className="text-sm text-gray-500 italic">
              Nenhum material adicionado ainda. Clique em &quot;Adicionar
              Material&quot; para compor este produto.
            </p>
          )}
        </div>

        <div className="flex gap-3 justify-end mt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400"
          >
            {isSubmitting ? "Salvando..." : "Salvar Produto"}
          </button>
        </div>
      </form>
    </div>
  );
}
