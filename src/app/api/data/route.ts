import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { prisma } from '@/src/lib/prisma';

// Helper to assert authentication and get tenant ID
async function getAuthContext() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    throw new Error('Unauthorized session. Please sign in.');
  }
  return {
    tenantId: (session.user as any).tenantId,
    email: session.user.email,
    role: (session.user as any).role,
  };
}

export async function GET(req: Request) {
  try {
    const { tenantId } = await getAuthContext();
    const { searchParams } = new URL(req.url);
    const resource = searchParams.get('resource');

    switch (resource) {
      case 'tenant': {
        const tenant = await prisma.tenant.findUnique({
          where: { id: tenantId },
          include: { users: { select: { email: true, name: true, role: true } } }
        });
        return NextResponse.json(tenant);
      }
      case 'products': {
        const products = await prisma.product.findMany({
          where: { tenantId },
          orderBy: { name: 'asc' },
        });
        return NextResponse.json(products);
      }
      case 'inventory': {
        const items = await prisma.inventoryItem.findMany({
          where: { tenantId },
          orderBy: { name: 'asc' },
        });
        return NextResponse.json(items);
      }
      case 'production': {
        const logs = await prisma.productionLog.findMany({
          where: { tenantId },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(logs);
      }
      case 'customers': {
        const customers = await prisma.customer.findMany({
          where: { tenantId },
          orderBy: { restaurantName: 'asc' },
        });
        return NextResponse.json(customers);
      }
      case 'ledger': {
        const entries = await prisma.ledgerEntry.findMany({
          where: { tenantId },
          orderBy: { date: 'desc' },
        });
        return NextResponse.json(entries);
      }
      case 'payments': {
        const logs = await prisma.paymentLog.findMany({
          where: { tenantId },
          orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json(logs);
      }
      default:
        return NextResponse.json({ error: 'Unknown data resource requested.' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('API GET error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const { tenantId, role } = await getAuthContext();
    const { searchParams } = new URL(req.url);
    const resource = searchParams.get('resource');
    const body = await req.json();

    // Enforce role-based access control adjustments if desired (Standard cashiers cannot add products, etc.)
    if (resource === 'products' && !['Owner', 'Manager'].includes(role)) {
      return NextResponse.json({ error: 'Access Denied: Only Owner or Managers can add products.' }, { status: 403 });
    }

    switch (resource) {
      case 'products': {
        const { id, name, category, unit, costPrice, sellingPrice, stock } = body;
        const newProduct = await prisma.product.create({
          data: {
            id: id || `p_${tenantId}_${Date.now()}`,
            name,
            category,
            unit,
            costPrice: Number(costPrice || 0),
            sellingPrice: Number(sellingPrice || 0),
            stock: Number(stock || 0),
            tenantId,
          }
        });
        return NextResponse.json(newProduct);
      }

      case 'inventory': {
        const { id, name, category, quantity, unit, reorderLevel, expiryDate } = body;
        const newItem = await prisma.inventoryItem.create({
          data: {
            id: id || `i_${tenantId}_${Date.now()}`,
            name,
            category,
            quantity: Number(quantity || 0),
            unit,
            reorderLevel: Number(reorderLevel || 0),
            expiryDate,
            tenantId,
          }
        });
        return NextResponse.json(newItem);
      }

      case 'production': {
        const { id, productId, productName, plannedQty, category, productionCost, productionDate } = body;
        
        // Subtract baseline ingredients to reflect food chemistry mechanics
        if (category === 'Paneer Production') {
          // Paneer requires milk! Deplete 5 Litres of milk per kg of paneer planned
          const milkRequired = Number(plannedQty || 0) * 5;
          const milkItem = await prisma.inventoryItem.findFirst({
            where: { tenantId, name: { contains: 'Milk' } }
          });
          if (milkItem) {
            await prisma.inventoryItem.update({
              where: { id: milkItem.id },
              data: { quantity: Math.max(0, milkItem.quantity - milkRequired) }
            });
          }
        } else if (category === 'Sweet Production') {
          // Sweets require milk and sugar
          const milkRequired = Number(plannedQty || 0) * 3;
          const sugarRequired = Number(plannedQty || 0) * 0.5;

          const milkItem = await prisma.inventoryItem.findFirst({
            where: { tenantId, name: { contains: 'Milk' } }
          });
          if (milkItem) {
            await prisma.inventoryItem.update({
              where: { id: milkItem.id },
              data: { quantity: Math.max(0, milkItem.quantity - milkRequired) }
            });
          }

          const sugarItem = await prisma.inventoryItem.findFirst({
            where: { tenantId, name: { contains: 'Sugar' } }
          });
          if (sugarItem) {
            await prisma.inventoryItem.update({
              where: { id: sugarItem.id },
              data: { quantity: Math.max(0, sugarItem.quantity - sugarRequired) }
            });
          }
        }

        const newRun = await prisma.productionLog.create({
          data: {
            id: id || `pr_${tenantId}_${Date.now()}`,
            productId,
            productName,
            plannedQty: Number(plannedQty || 0),
            actualQty: 0,
            unit: body.unit || 'kg',
            productionCost: Number(productionCost || 0),
            productionDate,
            category,
            status: 'Cooking',
            tenantId,
          }
        });
        return NextResponse.json(newRun);
      }

      case 'customers': {
        const { id, restaurantName, contactPerson, phone, address, gst, creditLimit, creditDays } = body;
        const newCustomer = await prisma.customer.create({
          data: {
            id: id || `c_${tenantId}_${Date.now()}`,
            restaurantName,
            contactPerson,
            phone,
            address,
            gst: gst || 'NOT_FOUND',
            creditLimit: Number(creditLimit || 100000),
            creditDays: Number(creditDays || 30),
            tenantId,
          }
        });
        return NextResponse.json(newCustomer);
      }

      case 'ledger': {
        const { id, customerId, itemName, quantity, unit, rate, date } = body;
        
        const customer = await prisma.customer.findFirst({
          where: { id: customerId, tenantId },
        });

        if (!customer) {
          return NextResponse.json({ error: 'Associated customer is invalid' }, { status: 404 });
        }

        const totalAmount = Number(quantity || 0) * Number(rate || 0);

        // Deduct products inventory to show realistic stock depletion upon dispatch!
        const product = await prisma.product.findFirst({
          where: { tenantId, name: { contains: itemName.slice(0, 5) } } // fuzzy search initial chars
        });
        if (product) {
          await prisma.product.update({
            where: { id: product.id },
            data: { stock: Math.max(0, product.stock - Number(quantity || 0)) }
          });
        }

        const newLedger = await prisma.ledgerEntry.create({
          data: {
            id: id || `l_${tenantId}_${Date.now()}`,
            customerId,
            customerName: customer.restaurantName,
            itemName,
            quantity: Number(quantity || 0),
            unit,
            rate: Number(rate || 0),
            amount: totalAmount,
            outstandingAmount: totalAmount,
            date,
            paymentStatus: 'Unpaid',
            tenantId,
          }
        });

        return NextResponse.json(newLedger);
      }

      default:
        return NextResponse.json({ error: 'Unknown data resource requested.' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('API POST error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { tenantId } = await getAuthContext();
    const { searchParams } = new URL(req.url);
    const resource = searchParams.get('resource');
    const { id, ...fields } = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Missing entry primary ID in patch body.' }, { status: 400 });
    }

    switch (resource) {
      case 'production': {
        const { status, actualQty } = fields;
        
        // Find the log
        const log = await prisma.productionLog.findFirst({
          where: { id, tenantId }
        });
        if (!log) {
          return NextResponse.json({ error: 'Production log not found.' }, { status: 404 });
        }

        const updated = await prisma.productionLog.update({
          where: { id },
          data: {
            status: status || log.status,
            actualQty: actualQty !== undefined ? Number(actualQty) : log.actualQty,
          }
        });

        // If batch completed, append to Catalog Stock!
        if (status === 'Done' && log.status !== 'Done') {
          const yieldQty = actualQty !== undefined ? Number(actualQty) : log.plannedQty;
          
          // Try to locate target catalog product
          const product = await prisma.product.findFirst({
            where: { tenantId, name: { contains: log.productName.slice(0, 6) } }
          });
          if (product) {
            await prisma.product.update({
              where: { id: product.id },
              data: { stock: product.stock + yieldQty }
            });
          }
        }

        return NextResponse.json(updated);
      }

      case 'ledger': {
        // Handle recorded payments clearing down ledger entry
        const { amountPaid, paymentMethod, date } = fields;

        const ledger = await prisma.ledgerEntry.findFirst({
          where: { id, tenantId }
        });
        if (!ledger) {
          return NextResponse.json({ error: 'Ledger entry not found.' }, { status: 404 });
        }

        const payVal = Number(amountPaid || 0);
        const newOutstanding = Math.max(0, ledger.outstandingAmount - payVal);
        const newStatus = newOutstanding === 0 ? 'Paid' : 'Partial';

        const updatedLedger = await prisma.ledgerEntry.update({
          where: { id },
          data: {
            outstandingAmount: newOutstanding,
            paymentStatus: newStatus
          }
        });

        // Insert payment audit trail log
        await prisma.paymentLog.create({
          data: {
            id: `pay_${tenantId}_${Date.now()}`,
            ledgerEntryId: id,
            amount: payVal,
            paymentMethod: paymentMethod || 'UPI',
            date: date || new Date().toISOString().split('T')[0],
            customerName: ledger.customerName,
            tenantId,
          }
        });

        return NextResponse.json(updatedLedger);
      }

      default:
        return NextResponse.json({ error: 'Target update resource is invalid.' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('API PATCH error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
