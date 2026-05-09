using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System;
using System.Linq;
using TaskBoard.Data;

namespace TaskBoard.Api.Extensions
{
    public static class DatabaseExtensions
    {
        /// <summary>
        /// Применить миграции при запуске приложения
        /// </summary>
        public static void ApplyMigrations(this WebApplication app)
        {
            using (var scope = app.Services.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<TaskBoardDbContext>();
                dbContext.Database.Migrate();
            }
        }

        /// <summary>
        /// Проверить подключение к БД
        /// </summary>
        public static bool CheckDatabaseConnection(this WebApplication app)
        {
            try
            {
                using (var scope = app.Services.CreateScope())
                {
                    var dbContext = scope.ServiceProvider.GetRequiredService<TaskBoardDbContext>();
                    return dbContext.Database.CanConnect();
                }
            }
            catch (Exception ex)
            {
                app.Logger.LogError($"Database connection failed: {ex.Message}");
                return false;
            }
        }

        /// <summary>
        /// Инициализировать БД с тестовыми данными
        /// </summary>
        public static void SeedDatabase(this WebApplication app)
        {
            using (var scope = app.Services.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<TaskBoardDbContext>();

                if (dbContext.Users.Any())
                    return; // БД уже инициализирована

                try
                {
                    // Добавить тестовых пользователей
                    var testUser = new TaskBoard.Models.User
                    {
                        Id = Guid.NewGuid(),
                        Email = "test@example.com",
                        PasswordHash = "hashed_password", // In production: use proper hashing
                        FullName = "Test User",
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };

                    dbContext.Users.Add(testUser);
                    dbContext.SaveChanges();

                    app.Logger.LogInformation("Database seeded with test data");
                }
                catch (Exception ex)
                {
                    app.Logger.LogError($"Database seeding failed: {ex.Message}");
                }
            }
        }
    }
}
