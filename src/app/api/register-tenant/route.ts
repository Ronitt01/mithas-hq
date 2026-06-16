import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      tenantId,
      tenantName,
      address,
      phone,
      gst,
      adminName,
      adminEmail,
      adminPassword,
    } = body;

    // Check missing fields
    if (!tenantId || !tenantName || !adminName || !adminEmail || !adminPassword) {
      return NextResponse.json({ error: 'Missing critical registration fields.' }, { status: 400 });
    }

    // Clean tenantId to lowercase alphabetic
    const cleanTenantId = tenantId.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!cleanTenantId) {
      return NextResponse.json({ error: 'Invalid tenant code.' }, { status: 400 });
    }

    // Check if Tenant exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { id: cleanTenantId },
    });
    if (existingTenant) {
      return NextResponse.json({ error: `Tenant code "${cleanTenantId}" is already taken.` }, { status: 409 });
    }

    // Check if User Email exists
    const existingUser = await prisma.user.findUnique({
      where: { email: adminEmail },
    });
    if (existingUser) {
      return NextResponse.json({ error: `Account with email "${adminEmail}" already exists.` }, { status: 409 });
    }

    // Hash admin password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create everything in a transaction!
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Tenant
      const tenant = await tx.tenant.create({
        data: {
          id: cleanTenantId,
          name: tenantName,
          gst: gst || 'NOT_DECLARED',
          address: address || 'N/A',
          phone: phone || 'N/A',
        }
      });

      // 2. Create Admin Owner User
      const user = await tx.user.create({
        data: {
          email: adminEmail,
          name: adminName,
          password: hashedPassword,
          role: 'Owner',
          tenantId: tenant.id,
        }
      });

      // 3. Let's auto-generate 3 baseline Sweet Products for them as helpful seed data!
      await tx.product.createMany({
        data: [
          {
            id: `p_${cleanTenantId}_gulab_jamun`,
            name: 'Standard Gulab Jamun',
            category: 'Sweet Production',
            unit: 'kg',
            costPrice: 200,
            sellingPrice: 420,
            stock: 30,
            tenantId: tenant.id,
          },
          {
            id: `p_${cleanTenantId}_laddu`,
            name: 'Pure Desi Ghee Besan Laddu',
            category: 'Sweet Production',
            unit: 'kg',
            costPrice: 180,
            sellingPrice: 380,
            stock: 25,
            tenantId: tenant.id,
          }
        ]
      });

      // 4. Let's auto-generate basic ingredients!
      await tx.inventoryItem.createMany({
        data: [
          {
            id: `i_${cleanTenantId}_milk`,
            name: 'Baseline Raw Milk',
            category: 'Raw Material',
            quantity: 100,
            unit: 'Litres',
            reorderLevel: 30,
            tenantId: tenant.id,
          },
          {
            id: `i_${cleanTenantId}_sugar`,
            name: 'Commercial White Sugar',
            category: 'Raw Material',
            quantity: 120,
            unit: 'kg',
            reorderLevel: 25,
            tenantId: tenant.id,
          }
        ]
      });

      return { tenant, user };
    });

    return NextResponse.json({
      success: true,
      message: 'Workspace registered successfully!',
      tenantId: result.tenant.id,
      adminEmail: result.user.email,
    });
  } catch (error: any) {
    console.error('Registration API error:', error);
    return NextResponse.json({ error: error.message || 'Server error during tenant setup' }, { status: 500 });
  }
}
