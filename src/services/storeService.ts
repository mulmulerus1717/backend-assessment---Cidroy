import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';

export class StoreService {
  async getTopProducts(limit: number = 10) {
    try {
      console.log('📊 Fetching top products, limit:', limit);
      
      // Use Prisma ORM instead of raw SQL
      const products = await prisma.product.findMany({
        where: { deletedAt: null },
        take: limit,
        include: {
          category: true,
          orderItems: {
            include: {
              order: true
            }
          },
          reviews: true
        }
      });
      
      // Calculate metrics
      const result = products.map(p => {
        const validItems = p.orderItems.filter(oi => 
          oi.order && ['DELIVERED', 'SHIPPED'].includes(oi.order.status)
        );
        
        const totalOrders = validItems.length;
        const totalQuantity = validItems.reduce((sum, oi) => sum + oi.quantity, 0);
        const totalRevenue = validItems.reduce((sum, oi) => sum + Number(oi.total), 0);
        const avgRating = p.reviews.length > 0 
          ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length 
          : null;
        
        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          price: p.price,
          stock: p.stock,
          description: p.description,
          categoryId: p.categoryId,
          category_name: p.category?.name || null,
          total_orders: totalOrders,
          total_quantity_sold: totalQuantity,
          total_revenue: totalRevenue,
          average_rating: avgRating,
          total_reviews: p.reviews.length
        };
      });
      
      // Sort by revenue
      result.sort((a, b) => Number(b.total_revenue) - Number(a.total_revenue));
      
      console.log('✅ Found products:', result.length);
      return result;
    } catch (error) {
      console.error('❌ Error in getTopProducts:', error);
      
      // Fallback: Return products without order data
      try {
        const products = await prisma.product.findMany({
          where: { deletedAt: null },
          take: limit,
          include: {
            category: true,
            reviews: true
          }
        });
        
        return products.map(p => ({
          ...p,
          category_name: p.category?.name || null,
          total_orders: 0,
          total_quantity_sold: 0,
          total_revenue: 0,
          average_rating: p.reviews.length > 0 
            ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length 
            : null,
          total_reviews: p.reviews.length
        }));
      } catch (fallbackError) {
        throw new AppError('Failed to fetch top products', 500);
      }
    }
  }

  async getRestockAlerts() {
    try {
      console.log('📊 Fetching restock alerts');
      
      // Use Prisma ORM - this is more reliable
      const products = await prisma.product.findMany({
        where: {
          deletedAt: null,
          stock: {
            lt: prisma.product.fields.minStock
          }
        },
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          minStock: true,
          category: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          stock: 'asc'
        }
      });
      
      // Add units_needed
      const result = products.map(p => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        min_stock: p.minStock,
        category_name: p.category?.name || null,
        units_needed: p.minStock - p.stock
      }));
      
      console.log('✅ Found restock alerts:', result.length);
      return result;
    } catch (error) {
      console.error('❌ Error in getRestockAlerts:', error);
      throw new AppError('Failed to fetch restock alerts', 500);
    }
  }

  async getRevenueReport(period: string = 'monthly') {
    try {
      console.log('📊 Fetching revenue report, period:', period);
      
      // Get orders grouped by period
      const orders = await prisma.order.findMany({
        where: {
          status: { in: ['DELIVERED', 'SHIPPED'] },
          createdAt: {
            gte: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000) // 12 months
          }
        },
        include: {
          items: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      // Group by period
      const grouped = new Map();
      
      orders.forEach(order => {
        let key;
        const date = new Date(order.createdAt);
        
        if (period === 'daily') {
          key = date.toISOString().split('T')[0];
        } else if (period === 'weekly') {
          const week = Math.ceil((date.getDate() - date.getDay() + 1) / 7);
          key = `${date.getFullYear()}-W${String(week).padStart(2, '0')}`;
        } else if (period === 'yearly') {
          key = `${date.getFullYear()}`;
        } else { // monthly
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }
        
        if (!grouped.has(key)) {
          grouped.set(key, {
            period: key,
            total_orders: 0,
            unique_customers: new Set(),
            total_revenue: 0,
            total_items_sold: 0
          });
        }
        
        const data = grouped.get(key);
        data.total_orders += 1;
        data.unique_customers.add(order.customerId);
        data.total_revenue += Number(order.totalAmount);
        data.total_items_sold += order.items.reduce((sum, item) => sum + item.quantity, 0);
      });
      
      // Convert to array and format
      const result = Array.from(grouped.values()).map(data => ({
        period: data.period,
        total_orders: data.total_orders,
        unique_customers: data.unique_customers.size,
        total_revenue: data.total_revenue,
        average_order_value: data.total_orders > 0 ? data.total_revenue / data.total_orders : 0,
        total_items_sold: data.total_items_sold
      }));
      
      // Sort by period descending
      result.sort((a, b) => b.period.localeCompare(a.period));
      
      console.log('✅ Found revenue data:', result.length);
      return result;
    } catch (error) {
      console.error('❌ Error in getRevenueReport:', error);
      throw new AppError('Failed to fetch revenue report', 500);
    }
  }

  async getCategoryRatings() {
    try {
      console.log('📊 Fetching category ratings');
      
      const categories = await prisma.category.findMany({
        where: { deletedAt: null },
        include: {
          products: {
            where: { deletedAt: null },
            include: {
              orderItems: {
                include: {
                  order: true
                }
              },
              reviews: true
            }
          }
        }
      });
      
      const result = categories.map(c => {
        const products = c.products;
        const totalProducts = products.length;
        
        let totalItemsSold = 0;
        let totalRevenue = 0;
        let totalReviews = 0;
        let ratingSum = 0;
        
        products.forEach(p => {
          const validItems = p.orderItems.filter(oi => 
            oi.order && ['DELIVERED', 'SHIPPED'].includes(oi.order.status)
          );
          
          totalItemsSold += validItems.reduce((sum, oi) => sum + oi.quantity, 0);
          totalRevenue += validItems.reduce((sum, oi) => sum + Number(oi.total), 0);
          
          p.reviews.forEach(r => {
            totalReviews += 1;
            ratingSum += r.rating;
          });
        });
        
        return {
          id: c.id,
          name: c.name,
          total_products: totalProducts,
          total_items_sold: totalItemsSold,
          total_revenue: totalRevenue,
          average_rating: totalReviews > 0 ? ratingSum / totalReviews : null,
          total_reviews: totalReviews
        };
      });
      
      // Filter categories with activity
      const filtered = result.filter(r => r.total_items_sold > 0 || r.total_reviews > 0);
      filtered.sort((a, b) => Number(b.total_revenue) - Number(a.total_revenue));
      
      console.log('✅ Found category ratings:', filtered.length);
      return filtered;
    } catch (error) {
      console.error('❌ Error in getCategoryRatings:', error);
      throw new AppError('Failed to fetch category ratings', 500);
    }
  }

  async getSilentCustomers() {
    try {
      console.log('📊 Fetching silent customers');
      
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      
      // Get all customers who have orders but no orders in last 90 days
      const customers = await prisma.customer.findMany({
        where: {
          deletedAt: null,
          orders: {
            some: {} // Has at least one order
          },
          AND: {
            orders: {
              none: {
                createdAt: {
                  gte: ninetyDaysAgo
                }
              }
            }
          }
        },
        include: {
          orders: {
            where: {
              status: { in: ['DELIVERED', 'SHIPPED'] }
            },
            select: {
              totalAmount: true,
              createdAt: true
            }
          }
        }
      });
      
      const result = customers.map(c => {
        const totalOrders = c.orders.length;
        const totalSpent = c.orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
        const lastOrderDate = c.orders.length > 0 
          ? c.orders.reduce((latest, o) => o.createdAt > latest ? o.createdAt : latest, c.orders[0].createdAt)
          : null;
        
        return {
          id: c.id,
          email: c.email,
          full_name: `${c.firstName} ${c.lastName}`,
          phone: c.phone,
          customer_since: c.createdAt,
          total_orders: totalOrders,
          total_spent: totalSpent,
          last_order_date: lastOrderDate
        };
      });
      
      // Sort by total spent descending
      result.sort((a, b) => Number(b.total_spent) - Number(a.total_spent));
      
      console.log('✅ Found silent customers:', result.length);
      return result;
    } catch (error) {
      console.error('❌ Error in getSilentCustomers:', error);
      throw new AppError('Failed to fetch silent customers', 500);
    }
  }
}

export const storeService = new StoreService();