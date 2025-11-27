using MyWebApi.Models;
using MyWebApi.Repositories;
using ClosedXML.Excel;

namespace MyWebApi.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _repository;

        public ProductService(IProductRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<Product>> GetAllProductsAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Product?> GetProductByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<Product> CreateProductAsync(Product product)
        {
            // Check if product name already exists
            if (await _repository.ExistsByNameAsync(product.Name))
            {
                throw new InvalidOperationException($"A product with the name '{product.Name}' already exists.");
            }

            return await _repository.CreateAsync(product);
        }

        public async Task<Product?> UpdateProductAsync(Product product)
        {
            // Add business logic/validation here if needed
            return await _repository.UpdateAsync(product);
        }

        public async Task<bool> DeleteProductAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }

        public async Task<(bool Success, string Message, int Count)> ImportProductsFromExcelAsync(Stream fileStream)
        {
            try
            {
                var products = new List<Product>();

                using (var workbook = new XLWorkbook(fileStream))
                {
                    var worksheet = workbook.Worksheets.FirstOrDefault();
                    if (worksheet == null)
                    {
                        return (false, "No worksheet found in the Excel file", 0);
                    }

                    var rows = worksheet.RowsUsed().Skip(1); // Skip header row
                    if (!rows.Any())
                    {
                        return (false, "Excel file is empty or contains only headers", 0);
                    }

                    int rowNumber = 2; // Start from row 2 (after header)
                    var namesInFile = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                    var duplicateRows = new List<int>();

                    foreach (var row in rows)
                    {
                        var name = row.Cell(1).GetString();
                        var priceValue = row.Cell(2).GetString();

                        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(priceValue))
                        {
                            rowNumber++;
                            continue; // Skip empty rows
                        }

                        if (!decimal.TryParse(priceValue, out decimal price))
                        {
                            return (false, $"Invalid price value at row {rowNumber}", 0);
                        }

                        // Check for duplicate names within the file
                        if (!namesInFile.Add(name))
                        {
                            duplicateRows.Add(rowNumber);
                        }

                        products.Add(new Product
                        {
                            Name = name,
                            Price = price
                        });
                        rowNumber++;
                    }

                    if (products.Count == 0)
                    {
                        return (false, "No valid products found in the Excel file", 0);
                    }

                    // Check for duplicates within the file
                    if (duplicateRows.Any())
                    {
                        return (false, $"Duplicate product names found in rows: {string.Join(", ", duplicateRows)}", 0);
                    }

                    // Check for existing names in the database
                    var productNames = products.Select(p => p.Name).ToList();
                    var existingNames = await _repository.GetExistingNamesAsync(productNames);

                    if (existingNames.Any())
                    {
                        return (false, $"The following product names already exist in the database: {string.Join(", ", existingNames)}", 0);
                    }

                    await _repository.CreateBulkAsync(products);
                    return (true, $"Successfully imported {products.Count} products", products.Count);
                }
            }
            catch (Exception ex)
            {
                return (false, $"Error importing products: {ex.Message}", 0);
            }
        }
    }
}
