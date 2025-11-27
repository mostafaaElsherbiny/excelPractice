import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

interface Product {
  id: number
  name: string
  price: number
}

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({ name: '', price: '' })
  const [isImporting, setIsImporting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const API_URL = 'http://localhost:5299/api/products'

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await axios.get<Product[]>(API_URL)
      setProducts(response.data)
    } catch (err) {
      setError('Failed to fetch products')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)

    const productData = {
      name: formData.name,
      price: parseFloat(formData.price)
    }

    try {
      if (editingProduct) {
        await axios.put(`${API_URL}/${editingProduct.id}`, {
          ...productData,
          id: editingProduct.id
        })
        setSuccessMessage('Product updated successfully')
      } else {
        await axios.post(API_URL, productData)
        setSuccessMessage('Product created successfully')
      }

      setFormData({ name: '', price: '' })
      setEditingProduct(null)
      setIsFormOpen(false)
      fetchProducts()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save product')
      console.error(err)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({ name: product.name, price: product.price.toString() })
    setIsFormOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    setError(null)
    try {
      await axios.delete(`${API_URL}/${id}`)
      fetchProducts()
    } catch (err) {
      setError('Failed to delete product')
      console.error(err)
    }
  }

  const handleCancel = () => {
    setFormData({ name: '', price: '' })
    setEditingProduct(null)
    setIsFormOpen(false)
  }

  const parseErrorMessage = (message: string) => {
    // Check for duplicate rows in file
    if (message.includes('Duplicate product names found in rows:')) {
      const rowsPart = message.split('rows:')[1]?.trim()
      const rows = rowsPart?.split(',').map(r => r.trim())
      return {
        title: '❌ Duplicate Product Names in Excel File',
        description: 'The following rows contain duplicate product names:',
        items: rows || []
      }
    }

    // Check for existing names in database
    if (message.includes('already exist in the database:')) {
      const namesPart = message.split('database:')[1]?.trim()
      const names = namesPart?.split(',').map(n => n.trim())
      return {
        title: '❌ Products Already Exist',
        description: 'The following product names already exist in the database:',
        items: names || []
      }
    }

    // Default error message
    return {
      title: '❌ Import Failed',
      description: message,
      items: []
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    setError(null)
    setSuccessMessage(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_URL}/import`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setSuccessMessage(`✅ ${response.data.message}`)
      fetchProducts()
      // Reset file input
      e.target.value = ''
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to import products'
      const parsedError = parseErrorMessage(errorMessage)

      if (parsedError.items.length > 0) {
        // Format error with list
        const listItems = parsedError.items.map(item => `• ${item}`).join('\n')
        setError(`${parsedError.title}\n${parsedError.description}\n\n${listItems}`)
      } else {
        setError(`${parsedError.title}\n${parsedError.description}`)
      }

      console.error(err)
      // Reset file input on error too
      e.target.value = ''
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Product Management</h1>
            <div className="flex gap-2">
              <label className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-200 cursor-pointer">
                {isImporting ? 'Importing...' : '📊 Import Excel'}
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  disabled={isImporting}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => setIsFormOpen(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
              >
                + Add Product
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <div className="flex justify-between items-start">
                <div className="flex-1 whitespace-pre-line">{error}</div>
                <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900 font-bold ml-4 text-xl leading-none">×</button>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 flex justify-between items-center">
              <span>{successMessage}</span>
              <button onClick={() => setSuccessMessage(null)} className="text-green-700 hover:text-green-900 font-bold">×</button>
            </div>
          )}

          {isFormOpen && (
            <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h2 className="text-xl font-semibold mb-4 text-gray-700">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition duration-200"
                >
                  {editingProduct ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded transition duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <p className="mt-2 text-gray-600">Loading products...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 px-6 text-center text-gray-500">
                        No products found. Click "Add Product" to create one.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="py-4 px-6 text-sm text-gray-900">{product.id}</td>
                        <td className="py-4 px-6 text-sm text-gray-900">{product.name}</td>
                        <td className="py-4 px-6 text-sm text-gray-900">${product.price.toFixed(2)}</td>
                        <td className="py-4 px-6 text-sm">
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-blue-600 hover:text-blue-800 font-medium mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
