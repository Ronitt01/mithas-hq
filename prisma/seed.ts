import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting multi-tenant database seeding...');

  // Basic Clean Up
  await prisma.paymentLog.deleteMany();
  await prisma.ledgerEntry.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.productionLog.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  const secPassword = await bcrypt.hash('MithasHQ@2026!', 10);

  // ===================== TENANT 1: SHAM SWEETS =====================
  console.log('Seeding tenant: Sham Sweets (shamsweets)...');
  const t1 = await prisma.tenant.create({
    data: {
      id: 'shamsweets',
      name: 'Sham Sweets',
      gst: '07AAAAA1234A1Z1',
      address: 'Chandni Chowk, Block B, New Delhi, India',
      phone: '+91 11 2345 6789',
    }
  });

  // Seed Users for Sham Sweets
  await prisma.user.createMany({
    data: [
      {
        email: 'admin@shamsweets.com',
        name: 'Sham Sweets Owner',
        password: secPassword,
        role: 'Owner',
        tenantId: t1.id,
      },
      {
        email: 'manager@shamsweets.com',
        name: 'Sham Sweets Manager',
        password: secPassword,
        role: 'Manager',
        tenantId: t1.id,
      },
      {
        email: 'cashier@shamsweets.com',
        name: 'Sham Sweets Billing Agent',
        password: secPassword,
        role: 'Cashier',
        tenantId: t1.id,
      },
      {
        email: 'chef@shamsweets.com',
        name: 'Sham Sweets Chef de Cuisine',
        password: secPassword,
        role: 'Production Staff',
        tenantId: t1.id,
      },
      {
        email: 'rider@shamsweets.com',
        name: 'Sham Sweets Delivery Rider',
        password: secPassword,
        role: 'Delivery Staff',
        tenantId: t1.id,
      }
    ]
  });

  // Catalog Products for Sham Sweets
  await prisma.product.createMany({
    data: [
      {
        id: 'p_shamsweets_kaju_katli',
        name: 'Premium Kaju Katli',
        category: 'Sweet Production',
        unit: 'kg',
        costPrice: 450.0,
        sellingPrice: 850.0,
        stock: 120.0,
        tenantId: t1.id,
      },
      {
        id: 'p_shamsweets_milk_cake',
        name: 'Fresh Dairy Milk Cake',
        category: 'Sweet Production',
        unit: 'kg',
        costPrice: 320.0,
        sellingPrice: 620.0,
        stock: 80.0,
        tenantId: t1.id,
      },
      {
        id: 'p_shamsweets_khoya_peda',
        name: 'Nostalgic Roasted Khoya Peda',
        category: 'Sweet Production',
        unit: 'kg',
        costPrice: 280.0,
        sellingPrice: 550.0,
        stock: 45.0,
        tenantId: t1.id,
      },
      {
        id: 'p_shamsweets_pure_ghee_soan_papdi',
        name: 'Pure Ghee Soan Papdi',
        category: 'Sweet Production',
        unit: 'kg',
        costPrice: 300.0,
        sellingPrice: 580.0,
        stock: 60.0,
        tenantId: t1.id,
      }
    ]
  });

  // Raw Inventory for Sham Sweets
  await prisma.inventoryItem.createMany({
    data: [
      {
        id: 'i_shamsweets_milk',
        name: 'Full Cream Buffalo Milk',
        category: 'Raw Material',
        quantity: 450.0,
        unit: 'Litres',
        reorderLevel: 150.0,
        expiryDate: '2026-06-20',
        tenantId: t1.id,
      },
      {
        id: 'i_shamsweets_sugar',
        name: 'Refined Sulphur-Free Sugar',
        category: 'Raw Material',
        quantity: 350.0,
        unit: 'kg',
        reorderLevel: 80.0,
        tenantId: t1.id,
      },
      {
        id: 'i_shamsweets_khoya',
        name: 'Creamy Bulk Khoya',
        category: 'Raw Material',
        quantity: 110.0,
        unit: 'kg',
        reorderLevel: 45.0,
        expiryDate: '2026-06-18',
        tenantId: t1.id,
      },
      {
        id: 'i_shamsweets_ghee',
        name: 'Desi Butter Ghee Tin',
        category: 'Raw Material',
        quantity: 90.0,
        unit: 'kg',
        reorderLevel: 30.0,
        tenantId: t1.id,
      },
      {
        id: 'i_shamsweets_designer_box',
        name: 'Premium Mithai Box 1kg',
        category: 'Packaging',
        quantity: 220.0,
        unit: 'pcs',
        reorderLevel: 50.0,
        tenantId: t1.id,
      }
    ]
  });

  // Production Batches for Sham Sweets
  await prisma.productionLog.createMany({
    data: [
      {
        id: 'pr_shamsweets_run_1',
        productId: 'p_shamsweets_milk_cake',
        productName: 'Fresh Dairy Milk Cake',
        plannedQty: 60.0,
        actualQty: 0.0,
        unit: 'kg',
        productionCost: 18000.0,
        productionDate: '2026-06-16',
        category: 'Sweet Production',
        status: 'Cooking',
        tenantId: t1.id,
      },
      {
        id: 'pr_shamsweets_run_2',
        productId: 'p_shamsweets_kaju_katli',
        productName: 'Premium Kaju Katli',
        plannedQty: 40.0,
        actualQty: 39.5,
        unit: 'kg',
        productionCost: 16000.0,
        productionDate: '2026-06-15',
        category: 'Sweet Production',
        status: 'Done',
        tenantId: t1.id,
      }
    ]
  });

  // CRM B2B Customers for Sham Sweets
  const c1 = await prisma.customer.create({
    data: {
      id: 'c_shamsweets_royal_palace',
      restaurantName: 'Royal Palace Banquet Hall',
      contactPerson: 'Vijay Kapoor',
      phone: '+91 98112 34567',
      address: 'Plot 4, Institutional Area, Sector 62, Noida, UP',
      gst: '09AAAAA1111A1Z1',
      creditLimit: 150000.0,
      creditDays: 30,
      tenantId: t1.id,
    }
  });

  const c2 = await prisma.customer.create({
    data: {
      id: 'c_shamsweets_golden_catering',
      restaurantName: 'Golden Petals Catering Co.',
      contactPerson: 'Anuj Bhatia',
      phone: '+91 99119 88776',
      address: 'B-70, Main Industrial Ring, Mayapuri Phase II, Delhi',
      gst: '07BBBBB2222B2Z2',
      creditLimit: 80000.0,
      creditDays: 15,
      tenantId: t1.id,
    }
  });

  // Ledger Invoices for Sham Sweets
  const l1 = await prisma.ledgerEntry.create({
    data: {
      id: 'l_shamsweets_led_1',
      customerId: c1.id,
      customerName: c1.restaurantName,
      itemName: 'B2B Kaju Katli Tray Dispatch',
      quantity: 50.0,
      unit: 'kg',
      rate: 850.0,
      amount: 42500.0,
      outstandingAmount: 42500.0,
      date: '2026-06-14',
      paymentStatus: 'Unpaid',
      tenantId: t1.id,
    }
  });

  const l2 = await prisma.ledgerEntry.create({
    data: {
      id: 'l_shamsweets_led_2',
      customerId: c2.id,
      customerName: c2.restaurantName,
      itemName: 'Nostalgic Roasted Khoya Peda Tray Dispatch',
      quantity: 30.0,
      unit: 'kg',
      rate: 550.0,
      amount: 16500.0,
      outstandingAmount: 0.0,
      date: '2026-06-13',
      paymentStatus: 'Paid',
      tenantId: t1.id,
    }
  });

  // Payment Transaction history
  await prisma.paymentLog.create({
    data: {
      id: 'pay_shamsweets_1',
      ledgerEntryId: l2.id,
      amount: 16500.0,
      paymentMethod: 'UPI',
      date: '2026-06-13',
      customerName: c2.restaurantName,
      tenantId: t1.id,
    }
  });


  // ===================== TENANT 2: ROYAL DAIRY FARM =====================
  console.log('Seeding tenant: Royal Dairy Farm (royal_dairy_farm)...');
  const t2 = await prisma.tenant.create({
    data: {
      id: 'royal_dairy_farm',
      name: 'Royal Dairy Farm',
      gst: '07BBBBB9876C1Z9',
      address: 'Karnal Highway Bypass, G.T. Road, Haryana, India',
      phone: '+91 184 220 5410',
    }
  });

  // Seed Users for Royal Dairy
  await prisma.user.createMany({
    data: [
      {
        email: 'owner@royaldairy.com',
        name: 'Rajesh Kumar (Owner)',
        password: secPassword,
        role: 'Owner',
        tenantId: t2.id,
      },
      {
        email: 'manager@royaldairy.com',
        name: 'Amit Sharma (Manager)',
        password: secPassword,
        role: 'Manager',
        tenantId: t2.id,
      },
      {
        email: 'cashier@royaldairy.com',
        name: 'Pooja Malhotra (Billing)',
        password: secPassword,
        role: 'Cashier',
        tenantId: t2.id,
      },
      {
        email: 'chef@royaldairy.com',
        name: 'Master Harpal (Kitchen Lead)',
        password: secPassword,
        role: 'Production Staff',
        tenantId: t2.id,
      }
    ]
  });

  // Catalog Products for Royal Dairy
  await prisma.product.createMany({
    data: [
      {
        id: 'p_royaldairy_paneer_block',
        name: 'Fresh Artisanal Paneer Blocks',
        category: 'Paneer Production',
        unit: 'kg',
        costPrice: 220.0,
        sellingPrice: 380.0,
        stock: 300.0,
        tenantId: t2.id,
      },
      {
        id: 'p_royaldairy_thick_dahi',
        name: 'Thick Creamy Dahi Cups',
        category: 'Dahi Production',
        unit: 'cups',
        costPrice: 15.0,
        sellingPrice: 35.0,
        stock: 500.0,
        tenantId: t2.id,
      },
      {
        id: 'p_royaldairy_butter',
        name: 'Salted Farmhouse Butter',
        category: 'Milk Production',
        unit: 'kg',
        costPrice: 340.0,
        sellingPrice: 520.0,
        stock: 40.0,
        tenantId: t2.id,
      }
    ]
  });

  // Raw Inventory for Royal Dairy
  await prisma.inventoryItem.createMany({
    data: [
      {
        id: 'i_royaldairy_milk',
        name: 'Direct Farm Raw Cow Milk',
        category: 'Raw Material',
        quantity: 1800.0,
        unit: 'Litres',
        reorderLevel: 450.0,
        expiryDate: '2026-06-19',
        tenantId: t2.id,
      },
      {
        id: 'i_royaldairy_coagulant',
        name: 'Organic Lemon Acid Coagulant',
        category: 'Raw Material',
        quantity: 80.0,
        unit: 'Litres',
        reorderLevel: 15.0,
        tenantId: t2.id,
      },
      {
        id: 'i_royaldairy_tub',
        name: 'White Plastic Safe Dahi Tubs',
        category: 'Packaging',
        quantity: 800.0,
        unit: 'pcs',
        reorderLevel: 100.0,
        tenantId: t2.id,
      }
    ]
  });

  // Production Logs for Royal Dairy
  await prisma.productionLog.createMany({
    data: [
      {
        id: 'pr_royaldairy_run_1',
        productId: 'p_royaldairy_paneer_block',
        productName: 'Fresh Artisanal Paneer Blocks',
        plannedQty: 150.0,
        actualQty: 155.0,
        unit: 'kg',
        productionCost: 35000.0,
        productionDate: '2026-06-15',
        category: 'Paneer Production',
        status: 'Done',
        tenantId: t2.id,
      },
      {
        id: 'pr_royaldairy_run_2',
        productId: 'p_royaldairy_thick_dahi',
        productName: 'Thick Creamy Dahi Cups',
        plannedQty: 300.0,
        actualQty: 0.0,
        unit: 'cups',
        productionCost: 4500.0,
        productionDate: '2026-06-16',
        category: 'Dahi Production',
        status: 'Setting',
        tenantId: t2.id,
      }
    ]
  });

  // Customers for Royal Dairy
  const c3 = await prisma.customer.create({
    data: {
      id: 'c_royaldairy_haldirams',
      restaurantName: 'Haldirams Banquets Node',
      contactPerson: 'Sanjay Thapar',
      phone: '+91 98330 11223',
      address: 'Sector 5, Connaught Place, New Delhi',
      gst: '07CCCCC3333C3Z3',
      creditLimit: 300000.0,
      creditDays: 45,
      tenantId: t2.id,
    }
  });

  // Dispatches
  const l3 = await prisma.ledgerEntry.create({
    data: {
      id: 'l_royaldairy_led_1',
      customerId: c3.id,
      customerName: c3.restaurantName,
      itemName: 'Artisanal Fresh Paneer Batches',
      quantity: 200.0,
      unit: 'kg',
      rate: 380.0,
      amount: 76000.0,
      outstandingAmount: 26000.0,
      date: '2026-06-14',
      paymentStatus: 'Partial',
      tenantId: t2.id,
    }
  });

  // Logs
  await prisma.paymentLog.create({
    data: {
      id: 'pay_royaldairy_1',
      ledgerEntryId: l3.id,
      amount: 50000.0,
      paymentMethod: 'Bank Transfer',
      date: '2026-06-15',
      customerName: c3.restaurantName,
      tenantId: t2.id,
    }
  });

  console.log('Multi-tenant database seeding completed perfectly! ✨');
}

main()
  .catch((e) => {
    console.error('Error during database seed execution:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
