using MyWebApi.Models;

namespace MyWebApi.Services
{
    public interface IProductService
    {
        Task<IEnumerable<Product>> GetAllProductsAsync();
        Task<Product?> GetProductByIdAsync(int id);
        Task<Product> CreateProductAsync(Product product);
        Task<Product?> UpdateProductAsync(Product product);
        Task<bool> DeleteProductAsync(int id);
        Task<(bool Success, string Message, int Count)> ImportProductsFromExcelAsync(Stream fileStream);
    }
}
