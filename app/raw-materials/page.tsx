"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setMaterials } from "@/store/slices/rawMaterialSlice";
import { RawMaterialPayload, RawMaterialService } from "@/services/api";
import CreateRawMaterialForm from "@/components/CreateRawMaterialForm";

export default function RawMaterialsPage() {
  const dispatch = useAppDispatch();
  const materials = useAppSelector((state) => state.rawMaterials.items);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<RawMaterialPayload>>(
    {},
  );

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const response = await RawMaterialService.getAll();
      dispatch(setMaterials(response.data));
    } catch (error) {
      console.error("Failed to fetch raw materials", error);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handlePatch = async (id: string, data: Partial<RawMaterialPayload>) => {
    try {
      await RawMaterialService.patch(id, data);
      setEditingId(null);
      fetchMaterials();
    } catch (error) {
      console.error("Failed to patch material", error);
      alert("Erro ao atualizar o material.");
    }
  };

  const startEditing = (material: {
    id: string;
    name: string;
    stockQuantity: number;
  }) => {
    setEditingId(material.id);
    setEditFormData({
      name: material.name,
      stockQuantity: material.stockQuantity,
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Excluir esta matéria-prima?")) return;
    try {
      await RawMaterialService.delete(id);
      fetchMaterials();
    } catch (error) {
      console.error("Failed to delete material", error);
    }
  };

  return (
    <section className="bg-gray-100 p-8 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 text-center">
          Gerenciador de Matérias-Primas
        </h1>
        {!isFormOpen && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm md:text-base"
          >
            Adicionar Material
          </button>
        )}
      </div>

      {isFormOpen && (
        <CreateRawMaterialForm
          onCancel={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false);
            fetchMaterials();
          }}
        />
      )}

      {loading ? (
        <p className="text-gray-600">Carregando...</p>
      ) : (
        <section className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-600 text-white border-b text-center text-sm md:text-base">
                <th className="p-2">Código</th>
                <th className="p-4">Nome</th>
                <th className="p-2">Quantidade em Estoque</th>
                <th className="p-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {materials.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-gray-500">
                    Nenhuma matéria-prima encontrada.
                  </td>
                </tr>
              ) : (
                materials.map((material) =>
                  editingId === material.id ? (
                    <tr
                      key={material.id}
                      className="border-b bg-blue-50 text-center text-sm md:text-base"
                    >
                      <td className="p-1 md:p-4">{material.id}</td>
                      <td className="p-2 md:p-4">
                        <input
                          type="text"
                          value={editFormData.name || ""}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              name: e.target.value,
                            })
                          }
                          className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="p-1 md:p-4">
                        <input
                          type="number"
                          value={editFormData.stockQuantity || 0}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              stockQuantity: Number(e.target.value),
                            })
                          }
                          className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="p-2 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-10 h-[10vh]">
                        <button
                          onClick={() => handlePatch(material.id, editFormData)}
                          className="text-green-600 hover:text-green-800 font-medium"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-red-500 hover:text-red-700 font-medium"
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr
                      key={material.id}
                      className="border-b hover:bg-gray-50 text-center text-sm md:text-base"
                    >
                      <td className="p-1 md:p-4">{material.id}</td>
                      <td className="p-2 md:p-4">{material.name}</td>
                      <td className="p-1 md:p-4">{material.stockQuantity}</td>
                      <td className="p-2 md:p-4 flex flex-col md:flex-row gap-2 md:gap-10 justify-center">
                        <button
                          onClick={() => startEditing(material)}
                          className="text-blue-500 hover:text-blue-700 font-medium"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(material.id)}
                          className="text-red-500 hover:text-red-700 font-medium"
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ),
                )
              )}
            </tbody>
          </table>
        </section>
      )}
    </section>
  );
}
