"use client";

import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setProducts, setLoading } from "@/store/slices/productSlice";
import {
  CompositionPayload,
  ProductPayload,
  ProductService,
  RawMaterialPayload,
  RawMaterialService,
} from "@/services/api";
import CreateProductForm from "@/components/CreateProductForm";

export default function ProductsPage() {
  const dispatch = useAppDispatch();
  const { items: products, loading } = useAppSelector(
    (state) => state.products,
  );

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<ProductPayload>>({});
  const [availableMaterials, setAvailableMaterials] = useState<
    RawMaterialPayload[]
  >([]);

  const fetchData = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const [productsRes, materialsRes] = await Promise.all([
        ProductService.getAll(),
        RawMaterialService.getAll(),
      ]);
      dispatch(setProducts(productsRes.data));
      setAvailableMaterials(materialsRes.data);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchProducts = async () => {
    try {
      const response = await ProductService.getAll();
      dispatch(setProducts(response.data));
    } catch (error) {
      console.error("Failed to fetch products", error);
    }
  };

  const handlePatch = async (id: string, data: Partial<ProductPayload>) => {
    try {
      await ProductService.patch(id, data);
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error("Failed to patch product", error);
      alert("Erro ao atualizar o produto.");
    }
  };

  const startEditing = (product: ProductPayload) => {
    setEditingId(product.id!);
    setEditFormData({
      name: product.name,
      price: product.price,
      compositions: product.compositions ? [...product.compositions] : [],
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Você tem certeza que quer deletar este produto?"))
      return;

    try {
      await ProductService.delete(id);
      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product", error);
    }
  };

  const handleAddComposition = () => {
    setEditFormData((prev) => ({
      ...prev,
      compositions: [
        ...(prev.compositions || []),
        { rawMaterialId: 0, requiredQuantity: 1 },
      ],
    }));
  };

  const handleRemoveComposition = (indexToRemove: number) => {
    setEditFormData((prev) => ({
      ...prev,
      compositions: prev.compositions?.filter(
        (_, index) => index !== indexToRemove,
      ),
    }));
  };

  const handleCompositionChange = (
    index: number,
    field: keyof CompositionPayload,
    value: number,
  ) => {
    setEditFormData((prev) => {
      const newCompositions = [...(prev.compositions || [])];
      newCompositions[index] = { ...newCompositions[index], [field]: value };
      return { ...prev, compositions: newCompositions };
    });
  };

  return (
    <section className="bg-gray-100 p-8 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Gerenciador de Produtos
        </h1>
        {!isFormOpen && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm md:text-base"
          >
            Adicionar Produto
          </button>
        )}
      </div>

      {isFormOpen && (
        <CreateProductForm
          onCancel={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false);
            fetchProducts();
          }}
        />
      )}

      {loading ? (
        <p className="text-gray-600">Carregando...</p>
      ) : (
        <section className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-gray-600 text-white border-b">
                <th className="p-2">Código</th>
                <th className="p-2">Nome</th>
                <th className="p-2">Valor (R$)</th>
                <th className="p-2">Composições</th>
                <th className="p-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-500">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                products.map((product) =>
                  editingId === product.id ? (
                    // Aqui é o modo de edição
                    <tr
                      key={product.id}
                      className="border-b bg-blue-50 text-sm md:text-base"
                    >
                      <td className="p-2">{product.id}</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={editFormData.name || ""}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              name: e.target.value,
                            })
                          }
                          className="w-full p-1 border border-gray-300 rounded"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.01"
                          value={editFormData.price || 0}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              price: Number(e.target.value),
                            })
                          }
                          className="w-full p-1 border border-gray-300 rounded"
                        />
                      </td>
                      <td className="p-2 min-w-75">
                        <div className="flex flex-col gap-2">
                          {editFormData.compositions?.map((comp, index) => (
                            <div
                              key={index}
                              className="flex gap-2 items-center"
                            >
                              <select
                                value={comp.rawMaterialId || ""}
                                onChange={(e) =>
                                  handleCompositionChange(
                                    index,
                                    "rawMaterialId",
                                    Number(e.target.value),
                                  )
                                }
                                className="w-2/3 p-1 border border-gray-300 rounded text-xs bg-white"
                              >
                                <option value="" disabled>
                                  Selecione o material...
                                </option>
                                {availableMaterials.map((material) => (
                                  <option key={material.id} value={material.id}>
                                    {material.name}
                                  </option>
                                ))}
                              </select>

                              <input
                                type="number"
                                min="1"
                                step="1"
                                placeholder="Qtd"
                                value={comp.requiredQuantity || ""}
                                onChange={(e) =>
                                  handleCompositionChange(
                                    index,
                                    "requiredQuantity",
                                    parseInt(e.target.value, 10) || 0,
                                  )
                                }
                                className="w-1/3 p-1 border border-gray-300 rounded text-xs"
                              />

                              <button
                                onClick={() => handleRemoveComposition(index)}
                                className="text-red-500 hover:text-red-700 font-bold px-2"
                                title="Remover item"
                              >
                                X
                              </button>
                            </div>
                          ))}
                          <button
                            onClick={handleAddComposition}
                            className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 py-1 px-2 rounded mt-1"
                          >
                            + Adicionar Matéria-Prima
                          </button>
                        </div>
                      </td>
                      <td className="p-2 flex flex-col items-center justify-center gap-2">
                        <button
                          onClick={() => handlePatch(product.id!, editFormData)}
                          className="text-green-600 hover:text-green-800 font-medium"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-gray-500 hover:text-gray-700 font-medium"
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ) : (
                    // Aqui é o modo de visualização normal
                    <tr
                      key={product.id}
                      className="border-b hover:bg-gray-50 text-center text-sm md:text-base"
                    >
                      <td className="p-1 md:p-4">{product.id}</td>
                      <td className="p-2 md:p-4">{product.name}</td>
                      <td className="p-1 md:p-4">
                        R$ {product.price?.toFixed(2)}
                      </td>
                      <td className="p-2 md:p-4 text-sm text-gray-600 text-left">
                        {product.compositions &&
                        product.compositions.length > 0 ? (
                          <ul className="list-disc list-inside">
                            {product.compositions.map((comp, idx) => (
                              <li key={idx}>
                                {comp.requiredQuantity}x{" "}
                                <span className="font-medium">
                                  {comp.rawMaterialName}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="italic">Sem composição</span>
                        )}
                      </td>
                      <td className="p-2 md:p-4 flex flex-col md:flex-row justify-center gap-2 md:gap-4">
                        <button
                          onClick={() => startEditing(product)}
                          className="text-blue-500 hover:text-blue-700 font-medium"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(product.id!)}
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
