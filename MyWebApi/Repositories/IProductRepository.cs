using MyWebApi.Models;

namespace MyWebApi.Repositories
{
    public interface IProductRepository
    {
        Task<IEnumerable<Product>> GetAllAsync();
        Task<Product?> GetByIdAsync(int id);
        Task<Product> CreateAsync(Product product);
        Task<Product?> UpdateAsync(Product product);
        Task<bool> DeleteAsync(int id);
        Task<bool> ExistsAsync(int id);
        Task<bool> ExistsByNameAsync(string name);
        Task<List<string>> GetExistingNamesAsync(IEnumerable<string> names);
        Task<IEnumerable<Product>> CreateBulkAsync(IEnumerable<Product> products);
    }
}
